"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import AuditResults from "@/components/AuditResults";
import { AUDIT_TOOLS, getToolPlan } from "@/lib/audit-catalogue";
import { auditWorkloads, type AuditInput, type AuditReport } from "@/lib/audit-engine";

const STORAGE_KEY = "tokenwise-audit-draft-v1";
const newInput = (index: number): AuditInput => ({
  id: `tool-${index + 1}`,
  toolId: "claude",
  planId: "team-standard",
  billedSeats: 4,
  activeSeats: 2,
  actualMonthlyPerSeat: 25,
  renewalDate: "",
  needsTeamControls: false,
  needsHeavyUsage: false,
  acceptsAlternative: false,
  acceptsFreeTier: false,
});

function decodeShared(encoded: string): AuditInput[] | null {
  if (encoded.length > 8000) return null;
  try {
    const normalized = encoded.replaceAll("-", "+").replaceAll("_", "/");
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
    const json = new TextDecoder().decode(Uint8Array.from(atob(padded), (character) => character.charCodeAt(0)));
    const value: unknown = JSON.parse(json);
    if (!Array.isArray(value) || value.length < 1 || value.length > 12) return null;
    return value.map((entry, index) => {
      if (!entry || typeof entry !== "object") throw new Error("invalid");
      const item = entry as Record<string, unknown>;
      const tool = AUDIT_TOOLS.find((candidate) => candidate.id === item.toolId);
      if (!tool || !getToolPlan(tool.id, String(item.planId))) throw new Error("invalid");
      const integer = (key: string, fallback: number, min: number, max: number) => {
        const field = item[key];
        return typeof field === "number" && Number.isFinite(field) && field >= min && field <= max ? Math.floor(field) : fallback;
      };
      return {
        id: `shared-${index}`,
        toolId: tool.id,
        planId: String(item.planId),
        billedSeats: integer("billedSeats", 1, 1, 10_000),
        activeSeats: integer("activeSeats", 1, 0, integer("billedSeats", 1, 1, 10_000)),
        actualMonthlyPerSeat: typeof item.actualMonthlyPerSeat === "number" && Number.isFinite(item.actualMonthlyPerSeat) && item.actualMonthlyPerSeat >= 0 ? Math.min(item.actualMonthlyPerSeat, 1_000_000) : 0,
        renewalDate: typeof item.renewalDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(item.renewalDate) && !Number.isNaN(Date.parse(`${item.renewalDate}T00:00:00`)) ? item.renewalDate : "",
        needsTeamControls: item.needsTeamControls === true,
        needsHeavyUsage: item.needsHeavyUsage === true,
        acceptsAlternative: item.acceptsAlternative === true,
        acceptsFreeTier: item.acceptsFreeTier === true,
      };
    });
  } catch {
    return null;
  }
}

export default function AnalyzePage() {
  const [inputs, setInputs] = useState<AuditInput[]>([newInput(0)]);
  const [report, setReport] = useState<AuditReport | null>(null);
  const [error, setError] = useState("");
  const [shareNotice, setShareNotice] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams(window.location.search);
      const shared = params.get("data");
      if (shared) {
        const decoded = decodeShared(shared);
        if (decoded) {
          setInputs(decoded);
          const requestedId = params.get("audit");
          const id = requestedId && /^[a-zA-Z0-9-]{8,80}$/.test(requestedId) ? requestedId : crypto.randomUUID();
          try { setReport(auditWorkloads(decoded, id)); } catch { setError("This shared audit could not be calculated."); }
          setShareNotice("An anonymized shared audit was loaded. Contact details are not part of this link.");
          return;
        }
        setError("This shared audit link is invalid or out of date.");
      }
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const bytes = new TextEncoder().encode(stored);
          let binary = "";
          for (const byte of bytes) binary += String.fromCharCode(byte);
          const encoded = btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/g, "");
          const decoded = decodeShared(encoded);
          if (decoded) setInputs(decoded);
        }
      } catch { localStorage.removeItem(STORAGE_KEY); }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  function updateInput(id: string, patch: Partial<AuditInput>) {
    setInputs((current) => current.map((input) => input.id === id ? { ...input, ...patch } : input));
    setReport(null);
  }

  function addTool() {
    if (inputs.length >= 12) return;
    setInputs((current) => [...current, { ...newInput(current.length), id: crypto.randomUUID() }]);
    setReport(null);
  }

  function calculate() {
    try {
      setReport(auditWorkloads(inputs, crypto.randomUUID()));
      setError("");
    } catch (caught) {
      setReport(null);
      setError(caught instanceof Error ? caught.message : "Please check the subscription details.");
    }
  }

  function saveDraft() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(inputs)); setShareNotice("Draft saved on this device."); }
    catch { setError("Unable to save this draft in your browser."); }
  }

  const inputClass = "mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100";

  return (
    <main className="min-h-screen bg-[#f7faf8] text-slate-900">
      <nav className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-5 md:px-12">
        <Link href="/" aria-label="Tokenwise home" className="text-[1.35rem] font-semibold tracking-[-0.055em] text-slate-950"><span>Token</span><span className="text-emerald-700">wise</span></Link>
        <Link href="/" className="text-sm font-medium text-slate-600 hover:text-emerald-800">Home</Link>
      </nav>
      <section className="mx-auto max-w-5xl px-4 py-10 md:px-6">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-800">AI SOFTWARE SPEND AUDIT</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">Check whether your AI subscriptions fit your team.</h1>
        <p className="mt-3 max-w-3xl text-slate-600">Enter the plans and seats on your invoice. We compare published plan prices and show conservative savings opportunities you can verify.</p>

        <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4 text-sm leading-6 text-slate-700">
          <strong>How usage is assessed:</strong> enter the billed seats and active users from your own records. This prototype does not connect to AI vendor accounts or inspect login history, so it cannot verify activity automatically. Check your usage records and plan terms before acting on a recommendation.
        </div>

        <div className="mt-6 rounded-xl border border-sky-200 bg-sky-50 p-4 text-sm leading-6 text-sky-950">
          <strong>Example data is prefilled:</strong> Claude Team, 4 billed seats, 2 active seats, and $25 per seat/month. Replace these with your own invoice details before running the audit; the example is not a recommendation. Pricing examples use US-dollar list prices checked on December 20, 2026. Enter the monthly price you actually pay per seat to account for region, taxes, contracts, or billing changes. We do not assume a Credex discount; request a quote for eligible credits.
        </div>
        {shareNotice && <p role="status" className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">{shareNotice}</p>}
        {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}

        <div className="mt-8 space-y-5">
          {inputs.map((input, index) => {
            const tool = AUDIT_TOOLS.find((candidate) => candidate.id === input.toolId)!;
            return (
              <article key={input.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
                <div className="mb-5 flex items-center justify-between">
                  <div><p className="text-xs font-bold uppercase tracking-widest text-emerald-800">SUBSCRIPTION {index + 1}</p><h2 className="mt-1 text-lg font-semibold">{tool.name}</h2></div>
                  {inputs.length > 1 && <button type="button" onClick={() => setInputs((current) => current.filter((item) => item.id !== input.id))} className="text-sm text-red-700 underline">Remove</button>}
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <label className="text-sm font-medium">AI tool<select className={inputClass} value={input.toolId} onChange={(event) => { const nextTool = AUDIT_TOOLS.find((item) => item.id === event.target.value)!; updateInput(input.id, { toolId: nextTool.id, planId: nextTool.plans[0].id, actualMonthlyPerSeat: nextTool.plans[0].monthlyPrice }); }}>
                    {AUDIT_TOOLS.map((option) => <option key={option.id} value={option.id}>{option.name}</option>)}
                  </select></label>
                  <label className="text-sm font-medium">Current plan<select className={inputClass} value={input.planId} onChange={(event) => { const plan = getToolPlan(input.toolId, event.target.value)!; updateInput(input.id, { planId: plan.id, actualMonthlyPerSeat: plan.monthlyPrice }); }}>
                    {tool.plans.map((plan) => <option key={plan.id} value={plan.id}>{plan.name} — ${plan.monthlyPrice}/seat/mo{plan.annualMonthlyPrice ? ` (annual: $${plan.annualMonthlyPrice}/mo)` : ""}</option>)}
                  </select></label>
                  <label className="text-sm font-medium">What you pay per seat / month (USD)<input className={inputClass} type="number" min="0" step="0.01" value={input.actualMonthlyPerSeat} onChange={(event) => updateInput(input.id, { actualMonthlyPerSeat: Number(event.target.value) })} /></label>
                  <label className="text-sm font-medium">Seats billed<input className={inputClass} type="number" min="1" max="10000" step="1" value={input.billedSeats} onChange={(event) => updateInput(input.id, { billedSeats: Number(event.target.value), activeSeats: Math.min(input.activeSeats, Number(event.target.value)) })} /></label>
                  <label className="text-sm font-medium">People actively using it<input className={inputClass} type="number" min="0" max={input.billedSeats} step="1" value={input.activeSeats} onChange={(event) => updateInput(input.id, { activeSeats: Number(event.target.value) })} /></label>
                  <label className="text-sm font-medium">Renewal date (optional)<input className={inputClass} type="date" value={input.renewalDate || ""} onChange={(event) => updateInput(input.id, { renewalDate: event.target.value })} /><span className="mt-1 block text-xs font-normal text-slate-500">Shown in this audit only. No reminder is sent.</span></label>
                </div>
                <div className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
                  <label className="flex items-start gap-2"><input type="checkbox" checked={input.needsTeamControls} onChange={(event) => updateInput(input.id, { needsTeamControls: event.target.checked })} className="mt-1 accent-emerald-700" /><span>We need shared workspace, admin, or organization controls.</span></label>
                  <label className="flex items-start gap-2"><input type="checkbox" checked={input.needsHeavyUsage} onChange={(event) => updateInput(input.id, { needsHeavyUsage: event.target.checked })} className="mt-1 accent-emerald-700" /><span>We rely on a high-usage / premium tier.</span></label>
                  <label className="flex items-start gap-2 sm:col-span-2"><input type="checkbox" checked={input.acceptsFreeTier} onChange={(event) => updateInput(input.id, { acceptsFreeTier: event.target.checked })} className="mt-1 accent-emerald-700" /><span>We have confirmed a free tier can meet our workflow and company policy.</span></label>
                  <label className="flex items-start gap-2 sm:col-span-2"><input type="checkbox" checked={input.acceptsAlternative} onChange={(event) => updateInput(input.id, { acceptsAlternative: event.target.checked })} className="mt-1 accent-emerald-700" /><span>We have checked the listed alternative category and are willing to consider switching. Confirm exact features, privacy, workflow, and usage fit before acting.</span></label>
                </div>
                <p className="mt-4 text-xs leading-5 text-slate-500">{tool.billingNote} <a className="font-medium text-emerald-800 underline" href={tool.source} target="_blank" rel="noreferrer">Official pricing source</a></p>
              </article>
            );
          })}
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <button type="button" onClick={addTool} disabled={inputs.length >= 12} className="rounded-lg border border-emerald-800 px-4 py-3 text-sm font-semibold text-emerald-900 hover:bg-emerald-50 disabled:opacity-50">+ Add another subscription</button>
          <button type="button" onClick={saveDraft} className="rounded-lg border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50">Save draft on this device</button>
          <button type="button" onClick={calculate} className="rounded-lg bg-emerald-800 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-emerald-900">Audit my subscriptions</button>
        </div>

        {report && <AuditResults key={report.auditId} report={report} />}
      </section>
      <footer className="border-t border-slate-200 bg-white px-5 py-6 text-center text-xs text-slate-500">Tokenwise · AI subscription plan audit · Verify plan details with each vendor before changing seats.</footer>
    </main>
  );
}
