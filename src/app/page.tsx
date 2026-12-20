import Link from "next/link";

const steps = [
  { n: "01", title: "List your AI subscriptions", body: "Choose the tools and plans you pay for, then enter seats billed, active users, and your real per-seat price." },
  { n: "02", title: "Check plan fit", body: "See unused seats, lower same-vendor tiers, and lower-priced alternatives in the same broad category." },
  { n: "03", title: "Review the numbers", body: "Get a monthly and annual estimate, per-tool reasoning, official sources, and a shareable anonymized audit." },
];

const highlights = [
  { title: "See seat usage gaps", body: "Compare the seats on your bill with the active users you enter, then review the possible difference." },
  { title: "Understand the price", body: "Compare your entered cost with published plan pricing and follow the source links." },
  { title: "Check plan fit", body: "Review lower tiers and alternatives with clear notes about what may not be comparable." },
  { title: "Share a clear summary", body: "Create an anonymized audit link so teammates can review the numbers and reasoning." },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f7faf9] text-slate-950">
      <nav className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/90 px-5 backdrop-blur-xl md:px-12">
        <Link href="/" aria-label="Tokenwise home" className="text-[1.35rem] font-semibold tracking-[-0.055em] text-slate-950"><span>Token</span><span className="text-emerald-700">wise</span></Link>
        <a href="#how-it-works" className="hidden text-sm text-slate-600 md:block">How it works</a>
        <Link href="/analyze" className="rounded-lg bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-slate-950/15 transition hover:-translate-y-0.5 hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700">Start a free audit →</Link>
      </nav>

      <section className="relative mx-auto grid max-w-6xl items-center gap-12 overflow-hidden px-5 py-16 md:grid-cols-[1.05fr_.95fr] md:gap-14 md:py-24">
        <div aria-hidden="true" className="pointer-events-none absolute -left-28 top-10 -z-0 h-80 w-80 rounded-full bg-emerald-200/35 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 bottom-0 -z-0 h-72 w-72 rounded-full bg-sky-200/35 blur-3xl" />
        <div className="relative z-10">
          <p className="inline-flex rounded-full border border-emerald-200 bg-white/80 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-emerald-900 shadow-sm">AI subscriptions · made easier to review</p>
          <h1 className="mt-6 max-w-2xl text-4xl font-extrabold leading-[1.06] tracking-[-0.045em] md:text-6xl">Know what your <span className="text-emerald-800">AI stack</span> is costing you.</h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">Audit seats, plans, and published prices across your team’s AI tools. Find possible savings without pretending a cheaper plan fits when it doesn’t.</p>
          <div className="mt-8 flex flex-wrap gap-3"><Link href="/analyze" className="rounded-xl bg-emerald-800 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-900/15 transition hover:-translate-y-0.5 hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700">Audit my AI subscriptions</Link><a href="#how-it-works" className="rounded-xl border border-slate-300 bg-white/80 px-6 py-3.5 text-sm font-semibold text-slate-800 transition hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700">See the process</a></div>
          <p className="mt-4 text-xs text-slate-500">Free to try · No account needed to calculate · No discounts assumed without a quote</p>
        </div>
        <div className="relative z-10 rounded-3xl border border-white bg-white/90 p-5 shadow-2xl shadow-slate-900/10 ring-1 ring-slate-900/5 backdrop-blur md:p-7">
          <div className="flex items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-slate-500">ILLUSTRATIVE AUDIT</p><h2 className="mt-2 text-xl font-bold">Team subscriptions</h2></div><span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">Example only</span></div>
          <div className="mt-6 space-y-3">{[{ name: "Claude Team Standard", detail: "4 billed seats · 2 active", price: "$100/mo" }, { name: "Cursor Teams", detail: "5 billed seats · 5 active", price: "$200/mo" }, { name: "Copilot Business", detail: "6 billed seats · 6 active", price: "$114/mo" }].map((row) => <div key={row.name} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 transition duration-200 hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md hover:shadow-slate-900/5"><div><p className="font-semibold">{row.name}</p><p className="mt-1 text-xs text-slate-500">{row.detail}</p></div><p className="font-bold text-slate-950">{row.price}</p></div>)}</div>
          <div className="mt-4 grid grid-cols-2 gap-3"><div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4"><p className="text-xs font-medium text-emerald-900">Possible monthly savings</p><p className="mt-1 text-xl font-bold text-emerald-800">Based on your inputs</p></div><div className="rounded-xl border border-slate-200 bg-slate-50 p-4"><p className="text-xs text-slate-600">What we check</p><p className="mt-1 text-sm font-semibold text-slate-900">Seat fit · plan fit · alternatives</p></div></div>
          <p className="mt-3 text-[11px] text-slate-500">Illustrative interface only; no sample savings claim is presented as a real audit result.</p>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white/70 py-6"><div className="mx-auto flex max-w-5xl flex-wrap justify-center gap-x-10 gap-y-3 px-5 text-sm font-semibold text-slate-600">{["Cursor", "Claude", "ChatGPT", "GitHub Copilot", "Windsurf", "Perplexity"].map((name) => <span key={name}>{name}</span>)}</div></section>

      <section className="mx-auto max-w-6xl px-5 pt-16 md:pt-20">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-800">A clearer subscription review</p><h2 className="mt-3 max-w-xl text-3xl font-bold tracking-tight md:text-4xl">Useful details for your next renewal.</h2></div><p className="max-w-md text-sm leading-6 text-slate-600">Keep the inputs, comparisons and possible savings easy to inspect before making a change.</p></div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{highlights.map((item, index) => <article key={item.title} className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg hover:shadow-slate-900/5"><span aria-hidden="true" className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-sm font-bold text-emerald-800 transition group-hover:bg-emerald-800 group-hover:text-white">0{index + 1}</span><h3 className="mt-4 font-bold text-slate-950">{item.title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{item.body}</p></article>)}</div>
      </section>

      <section id="how-it-works" className="mx-auto max-w-6xl px-5 py-20 md:py-24">
        <p className="text-center text-xs font-bold uppercase tracking-[0.18em] text-emerald-800">A practical check, not a sales pitch</p><h2 className="mx-auto mt-3 max-w-2xl text-center text-3xl font-bold tracking-tight md:text-4xl">Make the next renewal decision with better information.</h2>
        <div className="mt-12 grid gap-5 md:grid-cols-3">{steps.map((step) => <article key={step.n} className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-xl hover:shadow-slate-900/5"><span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-sm font-extrabold text-emerald-800 transition group-hover:bg-emerald-800 group-hover:text-white">{step.n}</span><h3 className="mt-5 text-lg font-bold">{step.title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{step.body}</p></article>)}</div>
      </section>

      <section className="mx-5 my-10 rounded-3xl border border-emerald-100 bg-gradient-to-br from-white via-emerald-50 to-sky-50 px-5 py-16 text-center shadow-sm md:mx-auto md:my-14 md:max-w-6xl"><p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-800">Start with your actual invoice</p><h2 className="mx-auto mt-3 max-w-2xl text-3xl font-bold tracking-tight text-slate-950">A clear audit begins with the seats you really use.</h2><p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-600">Enter what you pay. Review every reason and source. Keep control of the final plan decision.</p><Link href="/analyze" className="mt-7 inline-flex rounded-xl bg-emerald-800 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-900/15 transition hover:-translate-y-0.5 hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700">Start your audit →</Link></section>

      <footer className="flex flex-wrap items-center justify-between gap-4 px-5 py-7 text-xs text-slate-500 md:px-12"><Link href="/" aria-label="Tokenwise home" className="text-base font-semibold tracking-[-0.045em] text-slate-950"><span>Token</span><span className="text-emerald-700">wise</span></Link><Link href="/privacy" className="underline">Privacy</Link><span>Prices checked 20 Dec 2026 · Verify with vendors before renewal.</span></footer>
    </main>
  );
}
