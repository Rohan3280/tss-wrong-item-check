import Link from "next/link";

export const metadata = {
  title: "Where the 1-star reviews come from, and three fixes",
  description: "A teardown of 260 one- and two-star Play Store reviews, three concrete fixes and a live prototype.",
};

const evidence = [
  { area: "Delivery promises slip", n: 52, note: "Date passes, then a new “24–48 hours” promise; delivery attempts customers say never happened; marked delivered but not received." },
  { area: "Refund not credited or delayed", n: 35, note: "Refund shown as done but not in the bank, or credited as store money instead." },
  { area: "Support unreachable or scripted", n: 34, note: "The bot says it can't help and there is no route to a person. 21 of these also report a delivery, refund, exchange or wrong-item problem." },
  { area: "Exchange or return pickup stalls", n: 25, note: "Exchange cancelled because the size is out of stock, or a pickup is booked and never happens." },
  { area: "Wrong or missing item, claim denied", n: 17, note: "Customer is told the right item was sent." },
];

const fixes = [
  {
    title: "1. Honest delivery status",
    problem: "When a delivery date slips, the customer finds out by asking, and support can only read back the same status the app shows. That's the biggest group: 52 of 260.",
    build: [
      "Drive the delivery date from courier scan events, not from the date set at checkout.",
      "Flag a slip when the last scan is too old or the parcel is behind its lane's normal timing, and tell the customer first, with a new date and the reason.",
      "When a courier records a failed attempt, ask the customer in the app (“Were you available?”) and send disputed attempts back to the courier.",
    ],
    measure: "Share of late orders where we told the customer before they asked; “where is my order” contacts per 1,000 orders.",
  },
  {
    title: "2. Refund and exchange tracker",
    problem: "Refunds, exchanges and pickups stall with no visible owner: 35 refund and 25 exchange or pickup complaints.",
    build: [
      "One timeline per return: requested → pickup booked → picked up → checked → refund sent → credited, each with an expected time.",
      "A timer on every step. When one runs over, escalate automatically to the owning team, so the customer doesn't have to chase it.",
      "When the exchange size is out of stock, offer the choices in the app (another size, a similar design, or a refund to source) instead of cancelling.",
    ],
    measure: "Median days from request to credit; share of steps that run over their timer; repeat contacts per return.",
  },
  {
    title: "3. Human handoff with context",
    problem: "34 reviews say they couldn't reach a person. 208 of 259 replies on the Play Store point the customer to another channel, where the story starts again.",
    build: [
      "When the bot can't resolve something, it hands off to an agent with the order, the timeline, the photos and the chat already attached.",
      "Show the customer their place in the queue and an expected wait, and keep the same case open whichever channel they use next.",
      "Use the attached evidence to auto-approve the clear cases (as in the prototype below), so agents spend their time on the unclear ones.",
    ],
    measure: "Share of handoffs where the agent didn't need to ask again; time to first human reply; reopen rate.",
  },
];

export default function Teardown() {
  return (
    <main className="min-h-screen bg-[#f6f3ee] text-[#1b1b1f]">
      <header className="bg-[#e11b22] text-white">
        <div className="mx-auto max-w-4xl px-5 py-7">
          <p className="text-sm opacity-90">Teardown by Rahul Sharma, AI full-stack developer</p>
          <h1 className="mt-1 text-3xl font-extrabold leading-tight md:text-4xl">Where the 1-star reviews come from, and three fixes</h1>
          <p className="mt-2 max-w-3xl text-[15px] opacity-95">
            I read 260 one- and two-star Play Store reviews of The Souled Store app (Feb to Dec 2026), went through the app on an
            Android phone, and built a working prototype for one of the problems.
          </p>
          <Link href="/" className="mt-4 inline-block rounded-lg bg-white px-4 py-2 font-bold text-[#e11b22]">Try the live prototype →</Link>
        </div>
      </header>

      <div className="mx-auto max-w-4xl space-y-10 px-5 py-8">
        <section>
          <h2 className="text-xl font-bold">What the reviews say</h2>
          <p className="mt-1 text-sm text-slate-600">Counts out of 260. Reviews were tagged by keyword and one review can carry several tags, so the rows overlap. The other complaints were mostly about price, app speed, fit and quality.</p>
          <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white">
            {evidence.map((e) => (
              <div key={e.area} className="grid grid-cols-[1fr_auto] gap-x-4 border-b border-slate-100 p-4 last:border-0">
                <p className="font-semibold">{e.area}</p>
                <p className="text-right text-lg font-bold tabular-nums">{e.n}</p>
                <p className="col-span-2 mt-1 text-sm text-slate-600">{e.note}</p>
                <div className="col-span-2 mt-2 h-1.5 rounded bg-slate-100"><div className="h-1.5 rounded bg-[#e11b22]" style={{ width: `${(e.n / 52) * 100}%` }} /></div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-sm text-slate-700">The pattern: most of these aren&rsquo;t one-off failures. They are steps with no clock and no owner, so the customer becomes the escalation path.</p>
        </section>

        <section>
          <h2 className="text-xl font-bold">Three fixes</h2>
          <div className="mt-4 space-y-4">
            {fixes.map((f) => (
              <article key={f.title} className="rounded-xl border border-slate-200 bg-white p-5">
                <h3 className="text-lg font-bold">{f.title}</h3>
                <p className="mt-1 text-[15px] text-slate-700">{f.problem}</p>
                <p className="mt-3 text-sm font-semibold">What I&rsquo;d build</p>
                <ul className="mt-1 list-disc space-y-1 pl-5 text-[15px]">{f.build.map((b) => <li key={b}>{b}</li>)}</ul>
                <p className="mt-3 text-sm"><b>How we&rsquo;d know it worked:</b> {f.measure}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="rounded-xl border-2 border-[#1b1b1f] bg-white p-5">
          <h2 className="text-xl font-bold">Live prototype: the wrong-item check</h2>
          <p className="mt-1 text-[15px] text-slate-700">
            The app&rsquo;s Help menu already has “Product Support: Incomplete Order / Incorrect Size/Product”. Today it ends in a ticket.
            In the prototype the customer photographs what arrived; a vision model identifies the exact catalogue design (including
            lookalikes of the same character) and reads the size tag; plain rules decide, and every decision carries its evidence.
          </p>
          <Link href="/" className="mt-4 inline-block rounded-lg bg-[#1b1b1f] px-4 py-2 font-bold text-white">Open the prototype →</Link>
        </section>

      </div>

      <footer className="mx-auto max-w-4xl px-5 pb-10 text-xs text-slate-500">
        Independent work, not affiliated with The Souled Store. Based only on public Play Store reviews and my own use of the app.
      </footer>
    </main>
  );
}
