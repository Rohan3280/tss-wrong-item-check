import { readFile } from "node:fs/promises";
import path from "node:path";
import { CATALOG, byId } from "@/lib/catalog";

export const maxDuration = 60;

type Img = { mime: string; b64: string };

async function loadImage(src: string): Promise<Img> {
  if (src.startsWith("data:")) {
    const [head, b64] = src.split(",");
    return { mime: head.slice(5).split(";")[0] || "image/jpeg", b64 };
  }
  // only our own /public files
  const safe = path.normalize(src).replace(/^([/\\])+/, "");
  if (!/^(samples|catalog)[/\\][\w.\-/\\]+\.(jpg|jpeg|png)$/i.test(safe)) throw new Error("bad image path");
  const buf = await readFile(path.join(process.cwd(), "public", safe));
  return { mime: "image/jpeg", b64: buf.toString("base64") };
}

type Observation = {
  photo_kind: "garment" | "empty_package" | "unclear";
  matched_id: string | null;
  match_confidence: number;
  runner_up_id: string | null;
  visual_evidence: string;
  tag_size: string | null;
  tag_confidence: number;
  model_used?: string;
};

async function observe(photo: Img, tag: Img | null, modelOverride?: string): Promise<Observation> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY missing");
  const model = (process.env.NODE_ENV !== "production" && modelOverride) || process.env.GEMINI_MODEL || "gemini-flash-lite-latest";
  const parts: object[] = [{
    text:
      "You are checking a customer's photo of what arrived in a parcel against a small product catalogue. " +
      "Catalogue images follow, each preceded by its id. Then the CUSTOMER PHOTO, then optionally a SIZE TAG photo. " +
      "Report observations only, no decisions. Return JSON: {photo_kind: 'garment'|'empty_package'|'unclear', " +
      "matched_id: catalogue id the garment most likely is (or null), match_confidence: 0..1, runner_up_id, " +
      "visual_evidence: one sentence naming the specific print details that decided it, " +
      "tag_size: size text printed on the tag (e.g. 'M','XL') or null, tag_confidence: 0..1}. " +
      "Lookalikes exist (same character, different design): compare the actual print, colour and layout carefully.",
  }];
  for (const item of CATALOG) {
    const thumb = await loadImage(`/catalog/thumbs/${item.id}.jpg`);
    parts.push({ text: `CATALOGUE id=${item.id} (${item.name})` });
    parts.push({ inline_data: { mime_type: thumb.mime, data: thumb.b64 } });
  }
  parts.push({ text: "CUSTOMER PHOTO:" });
  parts.push({ inline_data: { mime_type: photo.mime, data: photo.b64 } });
  if (tag) {
    parts.push({ text: "SIZE TAG PHOTO:" });
    parts.push({ inline_data: { mime_type: tag.mime, data: tag.b64 } });
  }
  const body = JSON.stringify({ contents: [{ parts }], generationConfig: { responseMimeType: "application/json", temperature: 0 } });
  // Fast model first with a hard cap per try; one retry; then the stronger model.
  // Whole chain stays under the 60 s function limit; if all fail, say "busy" instead of hanging.
  const tries = [
    { model, ms: 15_000 },
    { model, ms: 15_000 },
    { model: "gemini-flash-latest", ms: 22_000 },
  ];
  const deadline = Date.now() + 56_000;
  let last = "";
  for (let i = 0; i < tries.length; i++) {
    const budget = Math.min(tries[i].ms, deadline - Date.now());
    if (budget < 3_000) break;
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${tries[i].model}:generateContent`, {
        method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key }, body,
        signal: AbortSignal.timeout(budget),
      });
      if (res.ok) {
        const data = await res.json();
        return { ...(JSON.parse(data.candidates[0].content.parts[0].text) as Observation), model_used: tries[i].model } as Observation;
      }
      last = `HTTP ${res.status}`;
      if (res.status !== 429 && res.status !== 503) throw new Error(`vision model error ${res.status}`);
    } catch (e) {
      const name = (e as Error).name;
      if (name !== "TimeoutError" && name !== "AbortError") throw e;
      last = "timeout";
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error(`vision model busy (${last})`);
}

// Plain, auditable rules. The model only observes; this decides.
function decide(orderedId: string, orderedSize: string, o: Observation) {
  const ordered = byId(orderedId)!;
  const got = o.matched_id ? byId(o.matched_id) : undefined;
  if (o.photo_kind === "empty_package")
    return { outcome: "missing", action: "Ship the item again now; check the packing station's scale log for this order; no customer back-and-forth.",
      headline: "Nothing inside: missing item confirmed by photo" };
  if (o.photo_kind === "unclear" || !got)
    return { outcome: "human", action: "Send to an agent with this evidence pack; ask the customer for one clearer photo.",
      headline: "Photo unclear: human review" };
  if (got.id !== ordered.id && o.match_confidence >= 0.8)
    return { outcome: "wrong_item", action: `Approve replacement of ${ordered.name} (${orderedSize}) at once; schedule pickup of the wrong item; log a mis-pick (${got.name} picked instead of ${ordered.name}).`,
      headline: `Wrong item: received "${got.name}"` };
  if (got.id !== ordered.id)
    return { outcome: "human", action: "Likely wrong item but not certain: agent confirms using this evidence pack.", headline: "Possible wrong item: needs a human" };
  if (o.tag_size && o.tag_confidence >= 0.8 && o.tag_size.toUpperCase() !== orderedSize.toUpperCase())
    return { outcome: "wrong_size", action: `Approve exchange to size ${orderedSize} at once (tag reads ${o.tag_size}); log a size mis-pick.`,
      headline: `Wrong size: tag says ${o.tag_size}, order was ${orderedSize}` };
  return { outcome: "matches", action: "Photo matches the order. Tell the customer what we see, and offer a human if they still disagree.",
    headline: "The item in the photo matches the order" };
}

export async function POST(req: Request) {
  const t0 = Date.now();
  try {
    const { orderedId, orderedSize, photo, tag, model } = await req.json();
    if (!byId(orderedId)) return Response.json({ error: "unknown item" }, { status: 400 });
    const obs = await observe(await loadImage(photo), tag ? await loadImage(tag) : null, model);
    const decision = decide(orderedId, String(orderedSize || ""), obs);
    return Response.json({ observation: obs, decision, ms: Date.now() - t0 });
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 500 });
  }
}
