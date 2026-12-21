import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { estimateWorkload } from "@/lib/llm-cost-engine";
import { parseShareToken } from "@/lib/share-codec";

type Props = { params: Promise<{ token: string }> };
export const instant = false;
const usd = (value: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(value);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { token } = await params;
  const shared = parseShareToken(token);
  if (!shared) return { title: "Shared estimate unavailable | Tokenwise" };
  const report = estimateWorkload(shared.lines);
  const description = `Illustrative LLM API estimate: ${usd(report.currentMonthlyCost)} current monthly spend and ${usd(report.monthlySavings)} possible savings from stated assumptions.`;
  return {
    title: "Shared LLM cost estimate | Tokenwise",
    description,
    openGraph: { title: "Shared LLM cost estimate | Tokenwise", description, type: "website", images: [`/report/${token}/opengraph-image`] },
    twitter: { card: "summary_large_image", title: "Shared LLM cost estimate | Tokenwise", description, images: [`/report/${token}/opengraph-image`] },
  };
}

export default async function SharedReportPage({ params }: Props) {
  const { token } = await params;
  const shared = parseShareToken(token);
  if (!shared) notFound();
  const report = estimateWorkload(shared.lines);
  return <main className="min-h-screen bg-[#f7faf8] px-4 py-10 text-slate-950 md:px-6 md:py-16"><div className="mx-auto max-w-4xl rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-8">
    <Link href="/" className="text-lg font-bold tracking-tight">Token<span className="text-emerald-700">wise</span></Link>
    <p className="mt-8 text-xs font-bold uppercase tracking-[0.16em] text-emerald-800">SHARED ILLUSTRATIVE ESTIMATE</p>
    <h1 className="mt-2 text-3xl font-bold tracking-tight">LLM workload cost review</h1>
    <p className="mt-3 text-sm leading-6 text-slate-600">Based on the shared workload inputs below. These are estimates, not provider invoices or guaranteed savings.</p>
    <div className="mt-6 grid gap-4 sm:grid-cols-2"><div className="rounded-2xl bg-slate-950 p-5 text-white"><p className="text-sm text-slate-300">Current monthly spend</p><p className="mt-2 text-3xl font-bold">{usd(report.currentMonthlyCost)}</p></div><div className="rounded-2xl bg-emerald-50 p-5"><p className="text-sm text-emerald-900">Possible savings/month</p><p className="mt-2 text-3xl font-bold text-emerald-900">{usd(report.monthlySavings)}</p><p className="mt-1 text-sm text-emerald-800">{usd(report.annualSavings)} annual estimate</p></div><div className="rounded-2xl border border-slate-200 p-5"><p className="text-sm text-slate-600">Estimated spend after stated assumptions</p><p className="mt-2 text-2xl font-bold">{usd(report.monthlyCostAfterAll)} / month</p></div><div className="rounded-2xl border border-slate-200 p-5"><p className="text-sm text-slate-600">How much is included</p><p className="mt-2 text-2xl font-bold">{report.findings.length} workload line{report.findings.length === 1 ? "" : "s"}</p></div></div>
    <section className="mt-8"><h2 className="text-xl font-semibold">Workload details</h2><div className="mt-3 space-y-3">{report.findings.map((finding, index) => <article key={finding.line.id} className="rounded-2xl border border-slate-200 p-4"><h3 className="font-semibold">{index + 1}. {finding.model.name} · {finding.line.taskType}</h3><p className="mt-1 text-sm text-slate-600">{finding.line.requestsPerMonth.toLocaleString()} requests/month · {finding.line.inputTokensPerRequest.toLocaleString()} input and {finding.line.outputTokensPerRequest.toLocaleString()} output tokens each</p><p className="mt-2 text-sm">Current: {usd(finding.currentMonthlyCost)} / month</p><p className="mt-1 text-sm text-emerald-800">{finding.recommendedModel ? `Lowest-priced tier-compatible candidate: ${finding.recommendedModel.name} (${usd(finding.downgradeSavingsMonthly)} possible model-change reduction)` : "No lower-priced model matches the selected tier."}</p><p className="mt-1 text-xs text-slate-600">Applied levers: model change {usd(finding.downgradeSavingsMonthly)} · routing {usd(finding.routingSavingsMonthly)} · batch {usd(finding.batchSavingsMonthly)} · cache {usd(finding.cacheSavingsMonthly)} · capacity scenario {usd(finding.committedCapacitySavingsMonthly)}</p></article>)}</div></section>
    <p className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950"><strong>Review before acting.</strong> Anyone with this URL can view the included workload models, volumes, and assumptions. It contains no email or company name. Benchmark scores and model tiers do not guarantee task quality. Verify prices, test representative requests, and confirm batch, cache, and capacity terms with providers.</p>
    <Link href="/analyze" className="mt-6 inline-flex rounded-xl bg-emerald-800 px-5 py-3 text-sm font-semibold text-white">Create your own estimate</Link>
  </div></main>;
}
