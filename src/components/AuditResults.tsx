"use client";

import { useEffect, useState, type FormEvent } from "react";
import { formatUSD } from "@/lib/cost-engine";
import { type AuditReport } from "@/lib/audit-engine";

function summaryFallback(report: AuditReport): string {
  if (report.monthlySavings === 0) return `Your estimated monthly spend is ${formatUSD(report.currentMonthly)}. Based on the plans and seat counts you entered, this audit did not find a clear subscription saving. That can be the right result when your team depends on its current usage limits, shared workspace, security, or support. Prices and plan features change, and your invoice may include tax, discounts, or variable usage charges. Confirm details with each vendor, then review this audit when your team, usage, or renewal terms change. No Credex discount is included because current availability and quote terms have not been verified.`;
  const largest = [...report.findings].sort((a, b) => b.monthlySavings - a.monthlySavings)[0];
  return `This audit estimates ${formatUSD(report.monthlySavings)} in possible monthly savings across ${report.findings.length} subscription${report.findings.length === 1 ? "" : "s"}, or ${formatUSD(report.annualSavings)} over a year. The largest opportunity is ${largest.tool.name}: ${largest.action.toLowerCase()}. The estimate uses the seat counts and prices you entered and published US-dollar list prices; it excludes tax, negotiated terms, variable usage charges, and cancellation fees. Before changing plans, confirm relevant features, privacy controls, usage limits, contract terms, and migration effort with your team and vendor. Alternatives are not guaranteed to be equivalent. No Credex discount is included because availability and quote terms must be confirmed directly.`;
}

function displayDate(value?: string): string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return "";
  const [year, month, day] = value.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(new Date(year, month - 1, day));
}

export default function AuditResults({ report }: { report: AuditReport }) {
  const [summary, setSummary] = useState(summaryFallback(report));
  const [summarySource, setSummarySource] = useState("template");
  const [shareMessage, setShareMessage] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [teamSize, setTeamSize] = useState("");
  const [website, setWebsite] = useState("");
  const [storageConsent, setStorageConsent] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [leadStatus, setLeadStatus] = useState("");
  const [leadError, setLeadError] = useState("");
  const highSavings = report.monthlySavings > 500;
  const honestLowSavings = report.monthlySavings < 100;

  useEffect(() => {
    let active = true;
    fetch("/api/audit-summary", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        currentMonthly: report.currentMonthly,
        recommendedMonthly: report.recommendedMonthly,
        monthlySavings: report.monthlySavings,
        annualSavings: report.annualSavings,
        findings: report.findings.map((finding) => ({ tool: finding.tool.name, plan: finding.plan.name, action: finding.action, savings: finding.monthlySavings, reason: finding.reason })),
      }),
    }).then(async (response) => {
      if (!response.ok) return;
      const result = await response.json();
      if (active && typeof result.summary === "string") {
        setSummary(result.summary);
        setSummarySource(result.source === "anthropic" ? "AI-assisted" : "template");
      }
    }).catch(() => undefined);
    return () => { active = false; };
  }, [report]);

  async function copyLink() {
    try {
      const safeInputs = report.findings.map(({ input }) => ({
        toolId: input.toolId,
        planId: input.planId,
        billedSeats: input.billedSeats,
        activeSeats: input.activeSeats,
        actualMonthlyPerSeat: input.actualMonthlyPerSeat,
        renewalDate: input.renewalDate || "",
        needsTeamControls: input.needsTeamControls,
        needsHeavyUsage: input.needsHeavyUsage,
        acceptsAlternative: input.acceptsAlternative,
        acceptsFreeTier: input.acceptsFreeTier,
      }));
      const bytes = new TextEncoder().encode(JSON.stringify(safeInputs));
      if (bytes.length > 6000) throw new Error("This report is too large to share as a link.");
      let binary = "";
      for (const byte of bytes) binary += String.fromCharCode(byte);
      const data = btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/g, "");
      const url = new URL(window.location.href);
      url.search = "";
      url.searchParams.set("audit", report.auditId);
      url.searchParams.set("data", data);
      await navigator.clipboard.writeText(url.toString());
      window.history.replaceState(null, "", url);
      setShareMessage("An anonymized audit link was copied. It contains tools, plans, seat counts, prices, and any renewal dates you entered, but no contact details. Anyone with the link can read those values.");
    } catch (error) {
      setShareMessage(error instanceof Error ? error.message : "Could not copy the link. Try again from a secure browser page.");
    }
  }

  async function submitLead(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLeadStatus("");
    setLeadError("");
    const form = event.currentTarget;
    const button = form.querySelector<HTMLButtonElement>("button[type=submit]");
    if (button) button.disabled = true;
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, company, role, teamSize, monthlySavings: report.monthlySavings, annualSavings: report.annualSavings, auditId: report.auditId, website, storageConsent, marketingConsent }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "We could not save your request.");
      setLeadStatus(result.emailSent ? "Your request is saved. A confirmation email is on its way." : "Your request is saved. Email confirmation is not configured yet.");
      setEmail("");
      setCompany("");
      setRole("");
      setTeamSize("");
      setStorageConsent(false);
      setMarketingConsent(false);
    } catch (error) {
      setLeadError(error instanceof Error ? error.message : "We could not save your request. Please try again.");
    } finally {
      if (button) button.disabled = false;
    }
  }

  return (
    <section id="audit-results" className="mt-10 space-y-6" aria-labelledby="audit-results-title">
      <div className="rounded-2xl bg-slate-950 p-6 text-white shadow-lg md:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-300">YOUR SUBSCRIPTION AUDIT</p>
        <h2 id="audit-results-title" className="mt-3 text-3xl font-bold md:text-4xl">{honestLowSavings ? "You’re spending well." : "Possible savings found"}</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div><p className="text-sm text-slate-300">Potential monthly savings</p><p className="mt-1 text-4xl font-bold text-emerald-300">{formatUSD(report.monthlySavings)}</p></div>
          <div><p className="text-sm text-slate-300">Potential annual savings</p><p className="mt-1 text-4xl font-bold">{formatUSD(report.annualSavings)}</p></div>
        </div>
        <div className="mt-5 grid gap-2 text-sm text-slate-300 sm:grid-cols-2"><p>Current estimated spend: <strong className="text-white">{formatUSD(report.currentMonthly)}/month</strong></p><p>Recommended estimate: <strong className="text-white">{formatUSD(report.recommendedMonthly)}/month</strong></p></div>
        <button type="button" onClick={copyLink} className="mt-6 rounded-lg bg-emerald-600 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-500">Copy shareable audit link</button>
        {shareMessage && <p role="status" className="mt-3 text-sm text-emerald-200">{shareMessage}</p>}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
        <h3 className="text-lg font-bold">Tool-by-tool findings</h3>
        <div className="mt-4 space-y-4">
          {report.findings.map((finding) => (
            <article key={finding.input.id} className="rounded-xl border border-slate-200 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div><h4 className="font-semibold">{finding.tool.name} · {finding.plan.name}</h4><p className="mt-1 text-sm text-slate-600">{finding.input.billedSeats} billed seat(s), {finding.input.activeSeats} active</p>{finding.input.renewalDate && <p className="mt-1 text-sm text-slate-600">Renewal date: {displayDate(finding.input.renewalDate)} · no reminder is scheduled</p>}</div>
                <a className="text-sm font-medium text-emerald-800 underline" href={finding.source} target="_blank" rel="noreferrer">Pricing source</a>
              </div>
              <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
                <div className="rounded-lg bg-slate-50 p-3"><dt className="text-slate-500">Current / month</dt><dd className="mt-1 font-bold">{formatUSD(finding.currentMonthly)}</dd></div>
                <div className="rounded-lg bg-slate-50 p-3"><dt className="text-slate-500">Possible savings / month</dt><dd className="mt-1 font-bold">{formatUSD(finding.monthlySavings)}</dd></div>
                <div className="rounded-lg bg-emerald-50 p-3"><dt className="text-emerald-900">Recommended action</dt><dd className="mt-1 font-bold text-emerald-950">{finding.action}</dd></div>
              </dl>
              <p className="mt-3 text-sm leading-6 text-slate-700">{finding.reason}</p>
              {finding.alternatives.length > 0 && <div className="mt-4 border-t border-slate-100 pt-3"><p className="text-xs font-bold uppercase tracking-wide text-slate-500">Alternatives to evaluate — not assumed equivalent</p><ul className="mt-2 space-y-2">{finding.alternatives.map((alternative) => <li key={`${alternative.tool.id}-${alternative.plan.id}`} className="text-sm text-slate-700"><strong>{alternative.tool.name} {alternative.plan.name}</strong> · {formatUSD(alternative.monthlyCost)}/month · up to {formatUSD(alternative.possibleSavings)}/month difference if it meets your needs. {alternative.reason}</li>)}</ul></div>}
            </article>
          ))}
        </div>
        <p className="mt-4 text-xs leading-5 text-slate-500">Estimate uses US list prices unless you entered your actual rate. It excludes tax, negotiated contracts, variable usage, migration costs, cancellation terms, and any unverified Credex discount. An alternative price is not a recommendation until workflow, privacy, and usage fit are checked.</p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
        <div className="flex flex-wrap items-center gap-2"><h3 className="text-lg font-bold">Personalized audit summary</h3><span className="rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-600">{summarySource}</span></div>
        <p className="mt-3 text-sm leading-7 text-slate-700">{summary}</p>
      </div>

      {highSavings && <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-5 md:p-6"><p className="text-xs font-bold uppercase tracking-widest text-emerald-900">CREDIT OPPORTUNITY</p><h3 className="mt-2 text-xl font-bold">Could discounted AI credits help your team?</h3><p className="mt-2 max-w-3xl text-sm leading-6 text-emerald-950">Your audit shows over $500/month in potential plan savings. Credex sources discounted AI infrastructure credits; eligibility and pricing depend on availability, so we have not included a discount in this estimate.</p><a href="https://credex.rocks" target="_blank" rel="noreferrer" className="mt-4 inline-flex rounded-lg bg-emerald-800 px-5 py-3 text-sm font-bold text-white">Explore Credex credits</a></div>}

      <div className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
        <h3 className="text-lg font-bold">Get an email confirmation</h3>
        <p className="mt-2 text-sm leading-6 text-slate-600">We’ll email a confirmation of your audit request. You can separately opt in to occasional Credex updates about relevant savings opportunities.</p>
        <form onSubmit={submitLead} className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium">Work email<input required type="email" maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5" /></label>
          <label className="text-sm font-medium">Company (optional)<input maxLength={120} value={company} onChange={(event) => setCompany(event.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5" /></label>
          <label className="text-sm font-medium">Role (optional)<input maxLength={80} value={role} onChange={(event) => setRole(event.target.value)} placeholder="Founder, engineering lead…" className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5" /></label>
          <label className="text-sm font-medium">Team size (optional)<select value={teamSize} onChange={(event) => setTeamSize(event.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5"><option value="">Select range</option><option value="1-5">1–5</option><option value="6-20">6–20</option><option value="21-50">21–50</option><option value="51-200">51–200</option><option value="201+">201+</option></select></label>
          <label className="sr-only" aria-hidden="true">Leave blank<input tabIndex={-1} autoComplete="off" value={website} onChange={(event) => setWebsite(event.target.value)} /></label>
          <label className="flex items-start gap-2 text-xs leading-5 text-slate-600 sm:col-span-2"><input required type="checkbox" checked={storageConsent} onChange={(event) => setStorageConsent(event.target.checked)} className="mt-1 accent-emerald-700" /><span>I agree that Tokenwise stores my contact details and audit totals to send this requested confirmation. <a href="/privacy" className="underline">Privacy details</a></span></label>
          <label className="flex items-start gap-2 text-xs leading-5 text-slate-600 sm:col-span-2"><input type="checkbox" checked={marketingConsent} onChange={(event) => setMarketingConsent(event.target.checked)} className="mt-1 accent-emerald-700" /><span>Optional: I agree to occasional Credex emails about relevant savings opportunities and major product updates. This choice is separate from your audit confirmation.</span></label>
          <button type="submit" className="rounded-lg bg-slate-900 px-5 py-3 text-sm font-bold text-white hover:bg-slate-800 sm:col-span-2">Send confirmation</button>
        </form>
        {leadStatus && <p role="status" className="mt-3 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">{leadStatus}</p>}
        {leadError && <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">{leadError}</p>}
      </div>
    </section>
  );
}
