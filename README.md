# Wrong-item check

A customer photographs what arrived. A vision model identifies the exact catalogue design (including lookalikes of the same character) and reads the size tag. Plain, auditable rules then decide: replace, exchange, reship, or hand to an agent with the evidence attached.

**Live demo and teardown:** https://tss.rahulsharma.cloud/teardown

## How it works

- [`src/app/api/check/route.ts`](src/app/api/check/route.ts): the model only observes (match, confidence, lookalike considered, tag size, one evidence sentence); `decide()` turns that into an outcome with fixed thresholds.
- Fast model first with a time cap per try, one retry, then a stronger model; a clear "busy" message instead of hanging.
- [`/teardown`](src/app/teardown/page.tsx): 260 one- and two-star Play Store reviews (2026), keyword-tagged, and three proposed fixes.

## Stack

Next.js 16, TypeScript, Tailwind, Gemini API, Cloudflare Workers (OpenNext).

## Run locally

```bash
npm install
# put GEMINI_API_KEY=... in .env.local
npm run dev
```

---

Independent prototype, not affiliated with The Souled Store. Product images are from the public catalogue, used only to illustrate; customer photos are simulated.
