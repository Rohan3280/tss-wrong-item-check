"use client";
import { useState } from "react";
import { CATALOG, SCENARIOS, byId, type Scenario } from "@/lib/catalog";

type Result = {
  observation: { photo_kind: string; matched_id: string | null; match_confidence: number; runner_up_id: string | null;
    visual_evidence: string; tag_size: string | null; tag_confidence: number; model_used?: string };
  decision: { outcome: string; headline: string; action: string };
  ms: number;
  error?: string;
};

const tone: Record<string, string> = {
  wrong_item: "bg-red-50 border-red-300 text-red-900",
  wrong_size: "bg-amber-50 border-amber-300 text-amber-900",
  missing: "bg-red-50 border-red-300 text-red-900",
  matches: "bg-emerald-50 border-emerald-300 text-emerald-900",
  human: "bg-slate-50 border-slate-300 text-slate-900",
};

const toDataUrl = (f: File) => new Promise<string>((res) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.readAsDataURL(f); });

export default function Home() {
  const [sc, setSc] = useState<Scenario>(SCENARIOS[0]);
  const [photo, setPhoto] = useState(SCENARIOS[0].photo);
  const [tag, setTag] = useState<string | undefined>(SCENARIOS[0].tag);
  const [orderedId, setOrderedId] = useState(SCENARIOS[0].orderedId);
  const [size, setSize] = useState(SCENARIOS[0].orderedSize);
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<Result | null>(null);

  const pick = (s: Scenario) => { setSc(s); setPhoto(s.photo); setTag(s.tag); setOrderedId(s.orderedId); setSize(s.orderedSize); setRes(null); };
  const ordered = byId(orderedId)!;

  async function run() {
    setBusy(true); setRes(null);
    try {
      const r = await fetch("/api/check", { method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ orderedId, orderedSize: size, photo, tag }) });
      setRes(await r.json());
    } catch { setRes({ error: "Network error" } as Result); }
    setBusy(false);
  }

  return (
    <main className="min-h-screen bg-[#f6f3ee] text-[#1b1b1f]">
      <header className="bg-[#e11b22] text-white">
        <div className="mx-auto max-w-6xl px-5 py-6">
          <p className="text-sm opacity-90">Prototype by Rahul Sharma, AI full-stack developer</p>
          <h1 className="mt-1 text-3xl font-extrabold leading-tight md:text-4xl">&ldquo;Wrong item&rdquo; resolved in seconds, not another 24&ndash;48 hour wait</h1>
          <p className="mt-2 max-w-3xl text-[15px] opacity-95">
            The customer photographs what arrived. A vision model identifies the exact catalogue item and reads the size tag;
            plain, auditable rules decide. Clear mis-picks are approved on the spot and logged against the packing station.
            Unclear cases go to an agent with the evidence already attached.
          </p>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-6 px-5 py-6 md:grid-cols-2">
        <section>
          <h2 className="text-lg font-bold">1. Pick a case</h2>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {SCENARIOS.map((s) => (
              <button key={s.key} onClick={() => pick(s)}
                className={`min-h-11 rounded-lg border px-3 py-2 text-left text-sm ${sc.key === s.key ? "border-[#e11b22] bg-white font-semibold" : "border-slate-300 bg-white/60"}`}>
                {s.title}
              </button>
            ))}
          </div>
          <p className="mt-2 text-sm text-slate-600">{sc.note}</p>

          <h2 className="mt-6 text-lg font-bold">2. The order</h2>
          <div className="mt-3 flex gap-4 rounded-xl border border-slate-200 bg-white p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/catalog/thumbs/${ordered.id}.jpg`} alt={ordered.name} className="h-28 w-24 rounded object-cover" />
            <div className="min-w-0 text-sm">
              <p className="font-semibold">{ordered.name}</p>
              <label className="mt-2 block">Item
                <select value={orderedId} onChange={(e) => setOrderedId(e.target.value)} className="mt-1 w-full rounded border p-1 text-[16px]">
                  {CATALOG.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </label>
              <label className="mt-2 block">Size{" "}
                <select value={size} onChange={(e) => setSize(e.target.value)} className="rounded border p-1 text-[16px]">
                  {["XS", "S", "M", "L", "XL", "XXL"].map((z) => <option key={z}>{z}</option>)}
                </select>
              </label>
            </div>
          </div>

          <h2 className="mt-6 text-lg font-bold">3. What the customer uploads</h2>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <figure className="rounded-xl border border-slate-200 bg-white p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo} alt="Customer photo" className="aspect-[3/4] w-full rounded object-cover" />
              <figcaption className="mt-1 text-xs text-slate-500">Parcel photo{photo.startsWith("/samples") ? " (simulated)" : ""}</figcaption>
              <input type="file" accept="image/*" capture="environment" className="mt-2 w-full text-xs"
                onChange={async (e) => { const f = e.target.files?.[0]; if (f) { setPhoto(await toDataUrl(f)); setRes(null); } }} />
            </figure>
            <figure className="rounded-xl border border-slate-200 bg-white p-2">
              {tag ? (/* eslint-disable-next-line @next/next/no-img-element */
                <img src={tag} alt="Size tag" className="aspect-[3/4] w-full rounded object-cover" />)
                : <div className="flex aspect-[3/4] items-center justify-center rounded bg-slate-100 text-sm text-slate-500">No tag photo</div>}
              <figcaption className="mt-1 text-xs text-slate-500">Size tag{tag?.startsWith("/samples") ? " (simulated)" : ""}</figcaption>
              <input type="file" accept="image/*" capture="environment" className="mt-2 w-full text-xs"
                onChange={async (e) => { const f = e.target.files?.[0]; if (f) { setTag(await toDataUrl(f)); setRes(null); } }} />
            </figure>
          </div>

          <button onClick={run} disabled={busy}
            className="mt-5 min-h-12 w-full rounded-xl bg-[#1b1b1f] text-lg font-bold text-white disabled:opacity-60">
            {busy ? "Checking the photo…" : "Check it"}
          </button>
        </section>

        <section>
          <h2 className="text-lg font-bold">4. Decision</h2>
          {!res && !busy && <p className="mt-3 text-slate-600">Run a check to see the decision, the evidence behind it and how long it took.</p>}
          {busy && <p className="mt-3 animate-pulse text-slate-600">Matching against the catalogue and reading the tag&hellip;</p>}
          {res?.error && <p className="mt-3 rounded-lg border border-red-300 bg-red-50 p-3 text-red-900">Error: {res.error}. The model may be busy; try again.</p>}
          {res && !res.error && (
            <div className="mt-3 space-y-3">
              <div className={`rounded-xl border p-4 ${tone[res.decision.outcome] || tone.human}`}>
                <p className="text-xl font-bold">{res.decision.headline}</p>
                <p className="mt-2 text-[15px]"><b>Action:</b> {res.decision.action}</p>
                <p className="mt-2 text-sm opacity-80">Decided in {(res.ms / 1000).toFixed(1)} s</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm">
                <p className="font-semibold">Evidence pack</p>
                <ul className="mt-2 space-y-1">
                  <li>Photo shows: <b>{res.observation.photo_kind.replace("_", " ")}</b></li>
                  {res.observation.matched_id && <li>Identified as: <b>{byId(res.observation.matched_id)?.name}</b> ({Math.round(res.observation.match_confidence * 100)}% sure)</li>}
                  {res.observation.runner_up_id && <li>Closest lookalike considered: {byId(res.observation.runner_up_id)?.name}</li>}
                  {res.observation.tag_size && <li>Size tag reads: <b>{res.observation.tag_size}</b> ({Math.round(res.observation.tag_confidence * 100)}% sure)</li>}
                  <li>Why: {res.observation.visual_evidence}</li>
                  <li className="text-slate-500">Model: {res.observation.model_used}. Rules decide; the model only observes.</li>
                </ul>
                {res.observation.matched_id && (
                  <div className="mt-3 flex gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/catalog/thumbs/${orderedId}.jpg`} alt="Ordered" className="h-24 w-20 rounded object-cover" />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/catalog/thumbs/${res.observation.matched_id}.jpg`} alt="Received" className="h-24 w-20 rounded object-cover" />
                    <p className="self-center text-xs text-slate-500">Ordered vs identified</p>
                  </div>
                )}
              </div>
            </div>
          )}
          <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-700">
            <p className="font-semibold">Where this plugs in</p>
            <p className="mt-1">App &rarr; Order &rarr; Help &rarr; &ldquo;Product Support: Incomplete Order / Incorrect Size/Product&rdquo;.
              Today that path ends in a ticket. With this check it ends in a decision. Wrong or missing items came up in 17 of 260
              one- and two-star Play Store reviews this year.</p>
          </div>
        </section>
      </div>
      <footer className="mx-auto max-w-6xl px-5 pb-10 text-xs text-slate-500">
        Independent prototype, not affiliated with The Souled Store. Product images are from the public catalogue and used only to illustrate; customer photos are simulated.
      </footer>
    </main>
  );
}
