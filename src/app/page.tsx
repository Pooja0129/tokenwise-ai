import Link from "next/link";

const steps = [
  { n: "01", title: "List your AI subscriptions", body: "Choose the tools and plans you pay for, then enter seats billed, active users, and your real per-seat price." },
  { n: "02", title: "Check plan fit", body: "See unused seats, lower same-vendor tiers, and lower-priced alternatives in the same broad category." },
  { n: "03", title: "Review the numbers", body: "Get a monthly and annual estimate, per-tool reasoning, official sources, and a shareable anonymized audit." },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-white text-slate-950">
      <nav className="flex h-16 items-center justify-between border-b border-slate-200 px-5 md:px-12">
        <Link href="/" className="text-xl font-extrabold tracking-tight">tokenwise<span className="text-emerald-700">AI</span></Link>
        <a href="#how-it-works" className="hidden text-sm text-slate-600 md:block">How it works</a>
        <Link href="/analyze" className="rounded-lg bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800">Start a free audit →</Link>
      </nav>

      <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-20 md:grid-cols-[1.05fr_.95fr] md:py-28">
        <div>
          <p className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-emerald-900">AI subscriptions · made easier to review</p>
          <h1 className="mt-6 max-w-2xl text-4xl font-extrabold leading-[1.06] tracking-tight md:text-6xl">Know what your AI stack is costing you.</h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">Audit seats, plans, and published prices across your team’s AI tools. Find possible savings without pretending a cheaper plan fits when it doesn’t.</p>
          <div className="mt-8 flex flex-wrap gap-3"><Link href="/analyze" className="rounded-lg bg-emerald-800 px-6 py-3.5 text-sm font-bold text-white hover:bg-emerald-900">Audit my AI subscriptions</Link><a href="#how-it-works" className="rounded-lg border border-slate-300 px-6 py-3.5 text-sm font-semibold text-slate-800 hover:bg-slate-50">See the process</a></div>
          <p className="mt-4 text-xs text-slate-500">Free to try · No account needed to calculate · No discounts assumed without a quote</p>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 shadow-sm md:p-7">
          <div className="flex items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-slate-500">ILLUSTRATIVE AUDIT</p><h2 className="mt-2 text-xl font-bold">Team subscriptions</h2></div><span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">Example only</span></div>
          <div className="mt-6 space-y-3">{[{ name: "Claude Team Standard", detail: "4 billed seats · 2 active", price: "$100/mo" }, { name: "Cursor Teams", detail: "5 billed seats · 5 active", price: "$200/mo" }, { name: "Copilot Business", detail: "6 billed seats · 6 active", price: "$114/mo" }].map((row) => <div key={row.name} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4"><div><p className="font-semibold">{row.name}</p><p className="mt-1 text-xs text-slate-500">{row.detail}</p></div><p className="font-bold">{row.price}</p></div>)}</div>
          <div className="mt-4 grid grid-cols-2 gap-3"><div className="rounded-xl bg-slate-950 p-4 text-white"><p className="text-xs text-slate-300">Possible monthly savings</p><p className="mt-1 text-2xl font-bold text-emerald-300">Based on your inputs</p></div><div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4"><p className="text-xs text-emerald-950">What we check</p><p className="mt-1 text-sm font-semibold text-emerald-950">Seat fit · plan fit · alternatives</p></div></div>
          <p className="mt-3 text-[11px] text-slate-500">Illustrative interface only; no sample savings claim is presented as a real audit result.</p>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-slate-50 py-6"><div className="mx-auto flex max-w-5xl flex-wrap justify-center gap-x-10 gap-y-3 px-5 text-sm font-semibold text-slate-600">{["Cursor", "Claude", "ChatGPT", "GitHub Copilot", "Windsurf", "Perplexity"].map((name) => <span key={name}>{name}</span>)}</div></section>

      <section id="how-it-works" className="mx-auto max-w-6xl px-5 py-20 md:py-24">
        <p className="text-center text-xs font-bold uppercase tracking-[0.18em] text-emerald-800">A practical check, not a sales pitch</p><h2 className="mx-auto mt-3 max-w-2xl text-center text-3xl font-bold tracking-tight md:text-4xl">Make the next renewal decision with better information.</h2>
        <div className="mt-12 grid gap-5 md:grid-cols-3">{steps.map((step) => <article key={step.n} className="rounded-2xl border border-slate-200 p-6"><span className="text-sm font-bold text-emerald-800">{step.n}</span><h3 className="mt-4 text-lg font-bold">{step.title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{step.body}</p></article>)}</div>
      </section>

      <section className="bg-slate-950 px-5 py-16 text-center text-white"><p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-300">Start with your actual invoice</p><h2 className="mx-auto mt-3 max-w-2xl text-3xl font-bold">A clear audit begins with the seats you really use.</h2><p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-300">Enter what you pay. Review every reason and source. Keep control of the final plan decision.</p><Link href="/analyze" className="mt-7 inline-flex rounded-lg bg-emerald-500 px-6 py-3.5 text-sm font-bold text-slate-950 hover:bg-emerald-400">Start your audit →</Link></section>

      <footer className="flex flex-wrap items-center justify-between gap-4 px-5 py-7 text-xs text-slate-500 md:px-12"><Link href="/" className="font-extrabold text-slate-900">tokenwise<span className="text-emerald-700">AI</span></Link><Link href="/privacy" className="underline">Privacy</Link><span>Prices checked 20 Dec 2026 · Verify with vendors before renewal.</span></footer>
    </main>
  );
}
