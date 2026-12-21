"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getModel, getModelsForProvider, PROVIDERS, type ProviderId } from "@/lib/llm-catalogue";
import { estimateWorkload, type QualityNeed, type TaskType, type WorkloadLine, type WorkloadReport } from "@/lib/llm-cost-engine";

const STORAGE_KEY = "tokenwise-llm-workload-v2";
const initialLine = (): WorkloadLine => ({
  id: "line-1",
  modelId: "gpt-6.2-sol",
  requestsPerMonth: 100_000,
  inputTokensPerRequest: 1_500,
  outputTokensPerRequest: 400,
  taskType: "chat",
  qualityNeed: "good-enough",
  repeatedPrefixPercent: 75,
  cacheHitPercent: 70,
  cacheRefreshesPerMonth: 30,
  batchEligiblePercent: 20,
});

function validStoredLines(value: unknown): value is WorkloadLine[] {
  if (!Array.isArray(value) || value.length < 1 || value.length > 12) return false;
  return value.every((item) => {
    if (!item || typeof item !== "object") return false;
    const line = item as Partial<WorkloadLine>;
    return typeof line.id === "string" && line.id.length <= 80
      && typeof line.modelId === "string" && Boolean(getModel(line.modelId))
      && Number.isSafeInteger(line.requestsPerMonth)
      && Number.isSafeInteger(line.inputTokensPerRequest)
      && Number.isSafeInteger(line.outputTokensPerRequest)
      && typeof line.taskType === "string"
      && typeof line.qualityNeed === "string"
      && typeof line.repeatedPrefixPercent === "number"
      && typeof line.cacheHitPercent === "number"
      && Number.isSafeInteger(line.cacheRefreshesPerMonth)
      && typeof line.batchEligiblePercent === "number";
  });
}

const taskNames: Record<TaskType, string> = {
  chat: "Chat assistant",
  classification: "Classification / extraction",
  summarization: "Summarization",
  code: "Code generation",
  rag: "RAG / Q&A",
  agentic: "Agentic / multi-step",
};
const qualityNames: Record<QualityNeed, string> = {
  frontier: "Must stay frontier",
  "good-enough": "Good enough is fine",
  cheapest: "Cheapest that works",
};

function usd(value: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(value);
}

export default function LLMOptimizer() {
  const [lines, setLines] = useState<WorkloadLine[]>([initialLine()]);
  const [report, setReport] = useState<WorkloadReport | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) return;
      const parsed: unknown = JSON.parse(stored);
      if (validStoredLines(parsed)) setLines(parsed);
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  function update(id: string, patch: Partial<WorkloadLine>) {
    setLines((current) => current.map((line) => line.id === id ? { ...line, ...patch } : line));
    setReport(null);
    setNotice("");
  }

  function calculate() {
    try {
      setReport(estimateWorkload(lines));
      setError("");
    } catch (cause) {
      setReport(null);
      setError(cause instanceof Error ? cause.message : "Check the workload details and try again.");
    }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
      setNotice("Workload saved in this browser.");
    } catch {
      setError("This browser could not save the workload.");
    }
  }

  const fieldClass = "mt-2 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-700 focus:ring-4 focus:ring-emerald-100";

  return (
    <main className="min-h-screen bg-[#f7faf8] text-slate-950">
      <nav className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-5 md:px-12">
        <Link href="/" aria-label="Tokenwise home" className="text-[1.35rem] font-semibold tracking-[-0.055em]"><span>Token</span><span className="text-emerald-700">wise</span></Link>
        <Link href="/" className="text-sm font-medium text-slate-600 hover:text-emerald-800">Home</Link>
      </nav>
      <section className="mx-auto max-w-5xl px-4 py-10 md:px-6 md:py-14">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-800">LLM API COST OPTIMIZER</p>
        <h1 className="mt-3 max-w-3xl text-3xl font-bold tracking-tight md:text-5xl">See what your model workload costs.</h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600">Estimate monthly spend from requests and token counts. Compare published model prices, then decide what is worth evaluating for your workload.</p>
        <div className="mt-6 rounded-2xl border border-sky-200 bg-sky-50 p-4 text-sm leading-6 text-sky-950">
          <strong>Example inputs are prefilled.</strong> Change them to match your workload. Prices are public USD list rates checked December 21, 2026; actual bills can differ by region, contract, caching, batch eligibility, and provider usage rules.
        </div>

        {notice && <p role="status" className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">{notice}</p>}
        {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}

        <div className="mt-8 space-y-5">
          {lines.map((line, index) => {
            const model = getModel(line.modelId) ?? getModel("gpt-6.2-sol")!;
            const providerModels = getModelsForProvider(model.provider);
            return <article key={line.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
              <div className="mb-5 flex items-center justify-between gap-3">
                <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-800">WORKLOAD {index + 1}</p><h2 className="mt-1 text-xl font-semibold">{taskNames[line.taskType]}</h2></div>
                {lines.length > 1 && <button type="button" onClick={() => { setLines((current) => current.filter((item) => item.id !== line.id)); setReport(null); }} className="rounded-lg px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50">Remove</button>}
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <label className="text-sm font-medium">Provider<select className={fieldClass} value={model.provider} onChange={(event) => { const provider = event.target.value as ProviderId; update(line.id, { modelId: getModelsForProvider(provider)[0].id }); }}>
                  {PROVIDERS.map((provider) => <option key={provider.id} value={provider.id}>{provider.name}</option>)}
                </select></label>
                <label className="text-sm font-medium">Current model<select className={fieldClass} value={line.modelId} onChange={(event) => update(line.id, { modelId: event.target.value })}>
                  {providerModels.map((option) => <option key={option.id} value={option.id}>{option.name} · ${option.inputPerMillion} in / ${option.outputPerMillion} out</option>)}
                </select></label>
                <label className="text-sm font-medium">Task type<select className={fieldClass} value={line.taskType} onChange={(event) => update(line.id, { taskType: event.target.value as TaskType })}>
                  {Object.entries(taskNames).map(([value, name]) => <option key={value} value={value}>{name}</option>)}
                </select></label>
                <label className="text-sm font-medium">Requests per month<input className={fieldClass} type="number" min="1" max="1000000000" step="1" value={line.requestsPerMonth} onChange={(event) => update(line.id, { requestsPerMonth: Number(event.target.value) })} /></label>
                <label className="text-sm font-medium">Average input tokens / request<input className={fieldClass} type="number" min="0" max="10000000" step="1" value={line.inputTokensPerRequest} onChange={(event) => update(line.id, { inputTokensPerRequest: Number(event.target.value) })} /></label>
                <label className="text-sm font-medium">Average output tokens / request<input className={fieldClass} type="number" min="0" max="10000000" step="1" value={line.outputTokensPerRequest} onChange={(event) => update(line.id, { outputTokensPerRequest: Number(event.target.value) })} /></label>
                <label className="text-sm font-medium">Quality requirement<select className={fieldClass} value={line.qualityNeed} onChange={(event) => update(line.id, { qualityNeed: event.target.value as QualityNeed })}>
                  {Object.entries(qualityNames).map(([value, name]) => <option key={value} value={value}>{name}</option>)}
                </select></label>
                <label className="text-sm font-medium">Stable repeated input prefix (%)<input className={fieldClass} type="number" min="0" max="100" step="1" value={line.repeatedPrefixPercent} onChange={(event) => update(line.id, { repeatedPrefixPercent: Number(event.target.value) })} /><span className="mt-1 block text-xs font-normal text-slate-500">Share of input tokens that stay identical across requests.</span></label>
                <label className="text-sm font-medium">Expected cache hit rate (%)<input className={fieldClass} type="number" min="0" max="100" step="1" value={line.cacheHitPercent} onChange={(event) => update(line.id, { cacheHitPercent: Number(event.target.value) })} /><span className="mt-1 block text-xs font-normal text-slate-500">Estimate from provider usage data if available.</span></label>
                <label className="text-sm font-medium">Cache refreshes per month<input className={fieldClass} type="number" min="0" max={line.requestsPerMonth} step="1" value={line.cacheRefreshesPerMonth} onChange={(event) => update(line.id, { cacheRefreshesPerMonth: Number(event.target.value) })} /><span className="mt-1 block text-xs font-normal text-slate-500">Each refresh writes the repeated prefix once for the non-batch workload.</span></label>
                <label className="text-sm font-medium">Requests that can wait up to 24 hours (%)<input className={fieldClass} type="number" min="0" max="100" step="1" value={line.batchEligiblePercent} onChange={(event) => update(line.id, { batchEligiblePercent: Number(event.target.value) })} /><span className="mt-1 block text-xs font-normal text-slate-500">{model.batchDiscountPercent ? `Provider batch rate: ${model.batchDiscountPercent}% off eligible requests.` : "No batch rate is included for this provider."}</span></label>
                <p className="self-end text-xs leading-5 text-slate-500">{model.cachedInputPerMillion !== undefined ? `Cache-read price: $${model.cachedInputPerMillion} per 1M tokens${model.cacheMinimumPrefixTokens ? ` · minimum stable prefix: ${model.cacheMinimumPrefixTokens} tokens` : ""}.` : "No cache rate is included for this model."}</p>
              </div>
              <p className="mt-5 text-xs leading-5 text-slate-500">List price: ${model.inputPerMillion} per 1M input tokens and ${model.outputPerMillion} per 1M output tokens. <a className="font-semibold text-emerald-800 underline" href={model.pricingUrl} target="_blank" rel="noreferrer">Official pricing source</a>{model.note ? ` · ${model.note}` : ""}</p>
            </article>;
          })}
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <button type="button" disabled={lines.length >= 12} onClick={() => { setLines((current) => [...current, { ...initialLine(), id: crypto.randomUUID() }]); setReport(null); }} className="rounded-xl border border-emerald-800 bg-white px-4 py-3 text-sm font-semibold text-emerald-900 hover:bg-emerald-50 disabled:opacity-50">+ Add workload line</button>
          <button type="button" onClick={save} className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50">Save on this device</button>
          <button type="button" onClick={calculate} className="rounded-xl bg-emerald-800 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-emerald-900">Calculate my costs</button>
        </div>

        {report && <section aria-live="polite" className="mt-8 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-800">YOUR ESTIMATE</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-slate-950 p-5 text-white"><p className="text-sm text-slate-300">Estimated monthly API spend</p><p className="mt-2 text-3xl font-bold">{usd(report.currentMonthlyCost)}</p></div>
            <div className="rounded-2xl bg-emerald-50 p-5"><p className="text-sm text-emerald-900">Estimated annual API spend</p><p className="mt-2 text-3xl font-bold text-emerald-900">{usd(report.currentAnnualCost)}</p></div>
            <div className="rounded-2xl border border-emerald-200 bg-white p-5"><p className="text-sm text-slate-600">Possible monthly batch savings</p><p className="mt-2 text-3xl font-bold text-emerald-800">{usd(report.batchSavingsMonthly)}</p></div>
            <div className="rounded-2xl bg-emerald-50 p-5"><p className="text-sm text-emerald-900">Estimated spend after batch</p><p className="mt-2 text-3xl font-bold text-emerald-900">{usd(report.monthlyCostAfterBatch)} / mo</p><p className="mt-1 text-xs text-emerald-800">{usd(report.annualCostAfterBatch)} / year</p></div>
            <div className="rounded-2xl border border-sky-200 bg-white p-5"><p className="text-sm text-slate-600">Estimated monthly cache savings</p><p className="mt-2 text-3xl font-bold text-sky-800">{usd(report.cacheSavingsMonthly)}</p><p className="mt-1 text-xs text-slate-500">Can be negative when cache writes cost more than reads save.</p></div>
            <div className="rounded-2xl bg-sky-50 p-5"><p className="text-sm text-sky-900">Estimated spend after batch + cache</p><p className="mt-2 text-3xl font-bold text-sky-900">{usd(report.monthlyCostAfterBatchAndCache)} / mo</p><p className="mt-1 text-xs text-sky-800">{usd(report.annualCostAfterBatchAndCache)} / year</p></div>
          </div>
          <p className="mt-4 text-sm leading-6 text-slate-600">Batch and caching are calculated on separate requests to avoid counting the same request for both savings. The cache estimate uses your repeated-prefix share, expected hit rate, and refresh count; it includes model-specific cache-read rates and write premiums where documented. It assumes a repeated prefix meets provider length and matching rules. Google Gemini and Together AI caching, cache storage, retries, taxes, and tool calls are not included.</p>
          <div className="mt-6 space-y-4">{report.findings.map((finding, index) => <article key={finding.line.id} className="rounded-2xl border border-slate-200 p-4">
            <div className="flex flex-wrap items-start justify-between gap-2"><div><h3 className="font-semibold">{index + 1}. {taskNames[finding.line.taskType]} · {finding.model.name}</h3><p className="mt-1 text-xs text-slate-500">{finding.line.requestsPerMonth.toLocaleString()} requests · {finding.line.inputTokensPerRequest.toLocaleString()} input / {finding.line.outputTokensPerRequest.toLocaleString()} output tokens each</p></div><div className="text-right"><p className="text-xs text-slate-500">List-price estimate</p><p className="font-bold">{usd(finding.currentMonthlyCost)} / mo</p><p className="mt-1 text-xs text-emerald-800">{finding.model.batchDiscountPercent ? `${usd(finding.monthlyCostAfterBatch)} after batch · ${usd(finding.batchSavingsMonthly)} possible savings` : "Batch discount not included for this provider"}</p><p className="mt-1 text-xs text-sky-800">{finding.model.cachedInputPerMillion !== undefined ? `${usd(finding.cacheSavingsMonthly)} cache effect · ${usd(finding.monthlyCostAfterBatchAndCache)} after both` : "Cache estimate not available for this model"}</p></div></div>
            {finding.lowerCostCandidates.length > 0 && <div className="mt-4"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Lower-priced models to evaluate</p><ul className="mt-2 grid gap-2 md:grid-cols-3">{finding.lowerCostCandidates.map(({ model: candidate, monthlyCost }) => <li key={candidate.id} className="rounded-xl bg-slate-50 p-3 text-sm"><span className="font-semibold">{candidate.name}</span><span className="mt-1 block text-slate-600">{usd(monthlyCost)} / mo at list price</span>{candidate.qualityEvidence ? <span className="mt-2 block text-xs leading-5 text-slate-600"><a className="font-semibold text-emerald-800 underline" href={candidate.qualityEvidence.url} target="_blank" rel="noreferrer">AA Index score: {candidate.qualityEvidence.score}/100</a> · {candidate.qualityEvidence.effort} effort</span> : <span className="mt-2 block text-xs leading-5 text-slate-500">No matched score in AA Index v5.1</span>}</li>)}</ul><p className="mt-2 text-xs leading-5 text-slate-500">Scores are broad benchmark context, not a prediction for your workload. Tested effort settings vary by model; see <a className="font-semibold text-emerald-800 underline" href="https://artificialanalysis.ai/articles/artificial-analysis-intelligence-index-v5-1" target="_blank" rel="noreferrer">AA Index v5.1 methodology</a> and validate candidates on your own tasks.</p></div>}
          </article>)}</div>
          <p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950"><strong>Quality check still matters.</strong> A lower token price does not prove another model can do the same job. Test candidates against your own task and quality bar before switching. Batch and cache savings depend on provider rules and your workload assumptions; confirm them with actual usage before changing a production setup.</p>
        </section>}
      </section>
      <footer className="border-t border-slate-200 bg-white px-5 py-6 text-center text-xs text-slate-500">Tokenwise · LLM API workload cost estimate · Verify current provider pricing before making a change.</footer>
    </main>
  );
}
