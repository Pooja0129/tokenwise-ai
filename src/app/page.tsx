import Link from "next/link";

const examples = [
  { name: "GPT-6.2 Sol", subtitle: "OpenAI · input $2 / output $10 per 1M", price: "Frontier-quality work" },
  { name: "Gemini 3.8 Flash", subtitle: "Google · input $0.75 / output $3.75 per 1M", price: "Balanced workloads" },
  { name: "Mistral 5 Nano", subtitle: "Mistral · input $0.105 / output $0.30 per 1M", price: "High-volume tasks" },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f7faf8] text-slate-950">
      <nav className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/90 px-5 backdrop-blur-xl md:px-12">
        <Link href="/" aria-label="Tokenwise home" className="text-[1.35rem] font-semibold tracking-[-0.055em]"><span>Token</span><span className="text-emerald-700">wise</span></Link>
        <a href="#how-it-works" className="hidden text-sm text-slate-600 md:block">How it works</a>
        <Link href="/analyze" className="rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800">Estimate my API spend →</Link>
      </nav>

      <section className="relative mx-auto grid max-w-6xl items-center gap-12 overflow-hidden px-5 py-16 md:grid-cols-[1.05fr_.95fr] md:gap-14 md:py-24">
        <div aria-hidden="true" className="pointer-events-none absolute -left-28 top-10 -z-0 h-80 w-80 rounded-full bg-emerald-200/35 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 bottom-0 -z-0 h-72 w-72 rounded-full bg-sky-200/35 blur-3xl" />
        <div className="relative z-10">
          <p className="inline-flex rounded-full border border-emerald-200 bg-white/80 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-emerald-900 shadow-sm">LLM API costs · easier to inspect</p>
          <h1 className="mt-6 max-w-2xl text-4xl font-extrabold leading-[1.06] tracking-[-0.045em] md:text-6xl">Find the cost of your <span className="text-emerald-800">LLM workload.</span></h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">Estimate what requests and tokens cost today. Compare published model prices and identify lower-cost models worth testing.</p>
          <div className="mt-8 flex flex-wrap gap-3"><Link href="/analyze" className="rounded-xl bg-emerald-800 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-900/15 transition hover:-translate-y-0.5 hover:bg-emerald-900">Estimate my LLM costs</Link><a href="#how-it-works" className="rounded-xl border border-slate-300 bg-white/80 px-6 py-3.5 text-sm font-semibold text-slate-800 transition hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-white">See how it works</a></div>
          <p className="mt-4 text-xs text-slate-500">Free to try · No account needed to calculate · Estimates use public list prices</p>
        </div>

        <aside className="relative z-10 rounded-3xl border border-white bg-white/95 p-5 shadow-2xl shadow-slate-900/10 ring-1 ring-slate-900/5 md:p-7" aria-label="Example model pricing only">
          <div className="flex items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-slate-500">ILLUSTRATIVE PRICE SNAPSHOT</p><h2 className="mt-2 text-xl font-bold">Model costs vary widely</h2></div><span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">Example only</span></div>
          <div className="mt-6 space-y-3">{examples.map((item) => <div key={item.name} className="rounded-xl border border-slate-200 bg-white p-4"><div className="flex flex-wrap items-center justify-between gap-2"><p className="font-semibold">{item.name}</p><p className="text-xs font-semibold text-slate-600">{item.price}</p></div><p className="mt-1 text-xs text-slate-500">{item.subtitle}</p></div>)}</div>
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4"><p className="text-xs font-medium text-emerald-900">What the estimate uses</p><p className="mt-1 text-sm font-semibold text-emerald-950">Requests × tokens × public rates</p></div>
          <p className="mt-3 text-[11px] leading-5 text-slate-500">Prices are snapshots, not quotes. Verify provider pricing and workload quality before switching.</p>
        </aside>
      </section>

      <section id="how-it-works" className="border-y border-slate-200 bg-white/70 py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-5"><p className="text-center text-xs font-bold uppercase tracking-[0.18em] text-emerald-800">A transparent estimate</p><h2 className="mx-auto mt-3 max-w-2xl text-center text-3xl font-bold tracking-tight md:text-4xl">Start with your workload, then inspect the math.</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">{[
            ["01", "Describe the workload", "Enter the model, request volume, average input and output tokens, and task type."],
            ["02", "See your current cost", "Tokenwise applies the published per-token rate to your monthly workload."],
            ["03", "Evaluate alternatives", "Compare lower-priced models, then test them against your own quality bar."],
          ].map(([n, title, body]) => <article key={n} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-sm font-extrabold text-emerald-800">{n}</span><h3 className="mt-5 text-lg font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{body}</p></article>)}</div>
        </div>
      </section>

      <section className="mx-5 my-10 rounded-3xl border border-emerald-100 bg-gradient-to-br from-white via-emerald-50 to-sky-50 px-5 py-14 text-center shadow-sm md:mx-auto md:my-14 md:max-w-6xl"><p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-800">Make the first estimate</p><h2 className="mx-auto mt-3 max-w-2xl text-3xl font-bold tracking-tight">A useful cost review starts with a few workload numbers.</h2><p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-600">No login. No provider connection. Just your inputs and a transparent estimate from published prices.</p><Link href="/analyze" className="mt-7 inline-flex rounded-xl bg-emerald-800 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-900/15 transition hover:-translate-y-0.5 hover:bg-emerald-900">Start a cost estimate →</Link></section>

      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 bg-white px-5 py-7 text-xs text-slate-500 md:px-12"><Link href="/" aria-label="Tokenwise home" className="text-base font-semibold tracking-[-0.045em] text-slate-950"><span>Token</span><span className="text-emerald-700">wise</span></Link><Link href="/privacy" className="underline">Privacy</Link><span>Public USD list prices checked 20 Dec 2026 · Verify with providers before acting.</span></footer>
    </main>
  );
}
