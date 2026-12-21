"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getModel, getModelsForProvider, PROVIDERS, type ProviderId } from "@/lib/llm-catalogue";
import { estimateWorkload, type QualityNeed, type TaskType, type WorkloadLine, type WorkloadReport } from "@/lib/llm-cost-engine";
import { createShareToken } from "@/lib/share-codec";

const STORAGE_KEY = "tokenwise-llm-workload-v3";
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
  routingEligiblePercent: 0,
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
      && typeof line.batchEligiblePercent === "number"
      && typeof line.routingEligiblePercent === "number";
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
  const [description, setDescription] = useState("");
  const [intakeBusy, setIntakeBusy] = useState(false);
  const [intakeReview, setIntakeReview] = useState<string[]>([]);
  const [shareLink, setShareLink] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
  const [leadCompany, setLeadCompany] = useState("");
  const [leadRole, setLeadRole] = useState("");
  const [leadTeamSize, setLeadTeamSize] = useState("");
  const [leadConsent, setLeadConsent] = useState(false);
  const [leadMarketing, setLeadMarketing] = useState(false);
  const [leadBusy, setLeadBusy] = useState(false);
  const [leadStatus, setLeadStatus] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (!stored) return;
        const parsed: unknown = JSON.parse(stored);
        if (validStoredLines(parsed)) setLines(parsed);
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  function update(id: string, patch: Partial<WorkloadLine>) {
    setLines((current) => current.map((line) => line.id === id ? { ...line, ...patch } : line));
    setReport(null);
    setNotice("");
    setShareLink("");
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

  async function interpretWorkload() {
    setIntakeBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/workload-intake", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ description }),
      });
      const result: unknown = await response.json();
      if (!response.ok || !result || typeof result !== "object") {
        const message = result && typeof result === "object" && typeof (result as { error?: unknown }).error === "string"
          ? (result as { error: string }).error
          : "OpenAI could not structure this description. Please use the manual form.";
        throw new Error(message);
      }
      const parsed = result as { lines?: unknown; inferredFields?: unknown; notes?: unknown };
      if (!Array.isArray(parsed.lines) || !validStoredLines(parsed.lines)) throw new Error("OpenAI returned values that need manual entry instead.");
      setLines(parsed.lines);
      setReport(null);
      const inferredFields = Array.isArray(parsed.inferredFields) ? parsed.inferredFields.filter((item): item is string => typeof item === "string") : [];
      const notes = Array.isArray(parsed.notes) ? parsed.notes.filter((item): item is string => typeof item === "string") : [];
      setIntakeReview([...inferredFields.map((field) => `Please verify: ${field}`), ...notes]);
      setNotice(`ChatGPT prepared ${parsed.lines.length} workload line${parsed.lines.length === 1 ? "" : "s"}. Review and correct every field below before calculating.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "ChatGPT intake is unavailable. Continue with the manual form.");
    } finally {
      setIntakeBusy(false);
    }
  }

  async function requestEstimateEmail(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!report || !leadConsent) return;
    setLeadBusy(true);
    setLeadStatus("");
    try {
      const response = await fetch("/api/workload-leads", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: leadEmail,
          company: leadCompany,
          role: leadRole,
          teamSize: leadTeamSize,
          lines,
          storageConsent: leadConsent,
          marketingConsent: leadMarketing,
        }),
      });
      const result: unknown = await response.json();
      const record = result && typeof result === "object" ? result as { success?: unknown; emailSent?: unknown; error?: unknown } : {};
      if (!response.ok || record.success !== true) {
        setLeadStatus(typeof record.error === "string" ? record.error : "We could not save your request. Please try again.");
      } else if (record.emailSent === true) {
        setLeadStatus("Your request is saved and a confirmation email is on its way.");
      } else {
        setLeadStatus("Your request is saved, but email delivery is not configured yet.");
      }
    } catch {
      setLeadStatus("We could not reach the email service. Please try again later.");
    } finally {
      setLeadBusy(false);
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

        <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" aria-labelledby="plain-intake-title">
          <h2 id="plain-intake-title" className="text-lg font-semibold">Describe it in your own words</h2>
          <p className="mt-1 text-sm leading-6 text-slate-600">ChatGPT can turn a short workload description into editable form fields. Check every number and model before calculating. If OpenAI is not configured or fails, the manual form below still works.</p>
          <label htmlFor="workload-description" className="mt-4 block text-sm font-medium">Workload description</label>
          <textarea id="workload-description" maxLength={6000} rows={4} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Example: Our support chat handles about 40,000 requests each month. It uses GPT-6.2 Sol, around 1,500 input and 400 output tokens per request, and the system prompt repeats on most requests." className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm leading-6 outline-none focus:border-emerald-700 focus:ring-4 focus:ring-emerald-100" />
          <div className="mt-3 flex flex-wrap items-center gap-3"><button type="button" disabled={intakeBusy || description.trim().length < 10} onClick={interpretWorkload} className="rounded-xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-50">{intakeBusy ? "Asking ChatGPT…" : "Turn description into fields"}</button><span className="text-xs text-slate-500">Your description is sent to OpenAI only when you press this button, and is not saved by Tokenwise.</span></div>
        </section>

        {notice && <div role="status" className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900"><p>{notice}</p>{intakeReview.length > 0 && <ul className="mt-2 list-inside list-disc">{intakeReview.map((item, index) => <li key={`${index}-${item}`}>{item}</li>)}</ul>}</div>}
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
                <label className="text-sm font-medium">Easy requests that could use a small model (%)<input className={fieldClass} type="number" min="0" max="100" step="1" value={line.routingEligiblePercent} onChange={(event) => update(line.id, { routingEligiblePercent: Number(event.target.value) })} /><span className="mt-1 block text-xs font-normal text-slate-500">Optional routing assumption. Leave at 0 unless you have an easy-request share to test.</span></label>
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
            <div className="rounded-2xl bg-emerald-50 p-5"><p className="text-sm text-emerald-900">Estimated optimized monthly spend</p><p className="mt-2 text-3xl font-bold text-emerald-900">{usd(report.monthlyCostAfterAll)}</p><p className="mt-1 text-xs text-emerald-800">After selected model, routing, batch, cache, and capacity assumptions</p></div>
            <div className="rounded-2xl border border-emerald-200 bg-white p-5"><p className="text-sm text-slate-600">Possible monthly savings</p><p className="mt-2 text-3xl font-bold text-emerald-800">{usd(report.monthlySavings)}</p></div>
            <div className="rounded-2xl bg-emerald-50 p-5"><p className="text-sm text-emerald-900">Possible annual savings</p><p className="mt-2 text-3xl font-bold text-emerald-900">{usd(report.annualSavings)}</p></div>
          </div>
          <div className="mt-5 rounded-2xl border border-slate-200 p-4"><h3 className="font-semibold">How the savings stack</h3><p className="mt-1 text-xs leading-5 text-slate-500">Applied in this order to avoid counting the same spend twice: quality-compatible model change → easy-request routing → batch on eligible requests → cache on remaining online traffic → illustrative 20% committed-capacity discount on the remaining amount.</p><div className="mt-3 space-y-2">{[["Model change", report.downgradeSavingsMonthly], ["Routing", report.routingSavingsMonthly], ["Batch", report.batchSavingsMonthly], ["Prompt cache", report.cacheSavingsMonthly], ["Committed capacity (illustrative)", report.committedCapacitySavingsMonthly]].map(([name, value]) => { const amount = Number(value); const width = report.currentMonthlyCost > 0 ? Math.min(100, amount / report.currentMonthlyCost * 100) : 0; return <div key={String(name)} className="grid grid-cols-[9rem_1fr_5rem] items-center gap-3 text-xs"><span className="text-slate-600">{name}</span><span className="h-2 overflow-hidden rounded-full bg-slate-100"><span className="block h-full rounded-full bg-emerald-600" style={{ width: `${Math.max(0, width)}%` }} /></span><span className="text-right font-semibold">{usd(amount)}</span></div>; })}</div><p className="mt-3 text-xs leading-5 text-slate-500">Committed capacity is an assignment scenario using a flat 20% off the remaining spend, not a provider quote. Cache uses the selected model&apos;s rates and only applies to online requests after batch. Google Gemini and Together AI caching, cache storage, retries, taxes, and tool calls are not included.</p></div>
          <div className="mt-6 space-y-4">{report.findings.map((finding, index) => <article key={finding.line.id} className="rounded-2xl border border-slate-200 p-4">
            <div className="flex flex-wrap items-start justify-between gap-2"><div><h3 className="font-semibold">{index + 1}. {taskNames[finding.line.taskType]} · Current: {finding.model.name}</h3><p className="mt-1 text-xs text-slate-500">{finding.line.requestsPerMonth.toLocaleString()} requests · {finding.line.inputTokensPerRequest.toLocaleString()} input / {finding.line.outputTokensPerRequest.toLocaleString()} output tokens each</p><p className="mt-2 text-sm text-emerald-800">{finding.recommendedModel ? <>Lowest-priced model matching this task&apos;s selected tier: <strong>{finding.recommendedModel.name}</strong> · {usd(finding.downgradeSavingsMonthly)} estimated monthly reduction before other levers.</> : "No cheaper model in the catalogue matches this quality tier; keep the current model for this estimate."}</p>{finding.line.routingEligiblePercent > 0 && <p className="mt-1 text-xs text-slate-600">Routing assumes {finding.line.routingEligiblePercent}% of requests are easy and can use a small model. Confirm this with representative requests.</p>}</div><div className="text-right"><p className="text-xs text-slate-500">Current list-price estimate</p><p className="font-bold">{usd(finding.currentMonthlyCost)} / mo</p><p className="mt-1 text-xs text-emerald-800">{usd(finding.monthlyCostAfterAll)} after all selected assumptions</p></div></div>
            {finding.lowerCostCandidates.length > 0 && <div className="mt-4"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Lower-priced models to evaluate</p><ul className="mt-2 grid gap-2 md:grid-cols-3">{finding.lowerCostCandidates.map(({ model: candidate, monthlyCost }) => <li key={candidate.id} className="rounded-xl bg-slate-50 p-3 text-sm"><span className="font-semibold">{candidate.name}</span><span className="mt-1 block text-slate-600">{usd(monthlyCost)} / mo at list price</span>{candidate.qualityEvidence ? <span className="mt-2 block text-xs leading-5 text-slate-600"><a className="font-semibold text-emerald-800 underline" href={candidate.qualityEvidence.url} target="_blank" rel="noreferrer">AA Index score: {candidate.qualityEvidence.score}/100</a> · {candidate.qualityEvidence.effort} effort</span> : <span className="mt-2 block text-xs leading-5 text-slate-500">No matched score in AA Index v5.1</span>}</li>)}</ul><p className="mt-2 text-xs leading-5 text-slate-500">Scores are broad benchmark context, not a prediction for your workload. Tested effort settings vary by model; see <a className="font-semibold text-emerald-800 underline" href="https://artificialanalysis.ai/articles/artificial-analysis-intelligence-index-v5-1" target="_blank" rel="noreferrer">AA Index v5.1 methodology</a> and validate candidates on your own tasks.</p></div>}
          </article>)}</div>
          <div className="mt-5 rounded-2xl border border-sky-200 bg-sky-50 p-4">
            <h3 className="font-semibold text-sky-950">Share this estimate</h3>
            <p className="mt-1 text-sm leading-6 text-sky-900">The link includes your workload numbers and model choices so anyone with it can view the estimate. It does not include your email or company name.</p>
            <button type="button" onClick={() => setShareLink(`${window.location.origin}/report/${createShareToken(lines)}`)} className="mt-3 rounded-xl border border-sky-300 bg-white px-4 py-2.5 text-sm font-semibold text-sky-950 hover:bg-sky-100">Create public result link</button>
            {shareLink && <div className="mt-3 flex flex-wrap gap-2"><input aria-label="Public result link" readOnly value={shareLink} className="min-w-0 flex-1 rounded-xl border border-sky-300 bg-white px-3 py-2 text-sm" /><button type="button" onClick={() => void navigator.clipboard.writeText(shareLink)} className="rounded-xl border border-sky-300 bg-white px-3 py-2 text-sm font-semibold text-sky-950">Copy link</button></div>}
          </div>
          <form onSubmit={requestEstimateEmail} className="mt-5 rounded-2xl border border-slate-200 p-4">
            <h3 className="font-semibold">{report.monthlySavings >= 1000 ? "Request a Credex review" : "Get an email copy of this estimate"}</h3>
            <p className="mt-1 text-sm leading-6 text-slate-600">We’ll store the contact and estimate details to handle your request. The confirmation email is a receipt; it does not verify ownership of the email address.</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="text-sm font-medium">Email<input required type="email" maxLength={254} autoComplete="email" value={leadEmail} onChange={(event) => setLeadEmail(event.target.value)} className={fieldClass} /></label>
              <label className="text-sm font-medium">Company (optional)<input maxLength={120} value={leadCompany} onChange={(event) => setLeadCompany(event.target.value)} className={fieldClass} /></label>
              <label className="text-sm font-medium">Role (optional)<input maxLength={80} value={leadRole} onChange={(event) => setLeadRole(event.target.value)} className={fieldClass} /></label>
              <label className="text-sm font-medium">Team size (optional)<select value={leadTeamSize} onChange={(event) => setLeadTeamSize(event.target.value)} className={fieldClass}><option value="">Select range</option><option value="1-5">1–5</option><option value="6-20">6–20</option><option value="21-50">21–50</option><option value="51-200">51–200</option><option value="201+">201+</option></select></label>
            </div>
            <label className="mt-4 flex items-start gap-2 text-sm leading-5 text-slate-700"><input type="checkbox" required checked={leadConsent} onChange={(event) => setLeadConsent(event.target.checked)} className="mt-1" /><span>I agree that Tokenwise stores my contact details and estimate totals to send this requested confirmation. <Link href="/privacy" className="underline">Privacy details</Link></span></label>
            <label className="mt-3 flex items-start gap-2 text-sm leading-5 text-slate-700"><input type="checkbox" checked={leadMarketing} onChange={(event) => setLeadMarketing(event.target.checked)} className="mt-1" /><span>Optional: I agree to occasional Credex emails about savings opportunities and product updates. This is separate from the estimate confirmation.</span></label>
            <button type="submit" disabled={leadBusy || !leadConsent} className="mt-4 w-full rounded-xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-50">{leadBusy ? "Sending request…" : "Send confirmation"}</button>
            {leadStatus && <p role="status" className="mt-3 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">{leadStatus}</p>}
          </form>
          <p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950"><strong>Quality check still matters.</strong> A lower token price does not prove another model can do the same job. Test candidates against your own task and quality bar before switching. Batch and cache savings depend on provider rules and your workload assumptions; confirm them with actual usage before changing a production setup.</p>
        </section>}
      </section>
      <footer className="border-t border-slate-200 bg-white px-5 py-6 text-center text-xs text-slate-500">Tokenwise · LLM API workload cost estimate · Verify current provider pricing before making a change.</footer>
    </main>
  );
}
