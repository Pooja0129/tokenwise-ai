import { NextRequest } from "next/server";
import { estimateWorkload } from "@/lib/llm-cost-engine";
import { parseWorkloadLead } from "@/lib/lead-schema";
import { createShareToken } from "@/lib/share-codec";

const requestsByAddress = new Map<string, { count: number; resetAt: number }>();
const MAX_PER_HOUR_PER_ADDRESS = 5;

function allowAddress(address: string): boolean {
  const now = Date.now();
  for (const [key, value] of requestsByAddress) if (value.resetAt <= now) requestsByAddress.delete(key);
  const current = requestsByAddress.get(address);
  if (current && current.resetAt > now && current.count >= MAX_PER_HOUR_PER_ADDRESS) return false;
  if (current && current.resetAt > now) current.count += 1;
  else requestsByAddress.set(address, { count: 1, resetAt: now + 60 * 60 * 1000 });
  return true;
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ error: "Please check the form and try again." }, { status: 400 }); }
  const lead = parseWorkloadLead(body);
  if (!lead) return Response.json({ error: "Enter a valid email, review the consent box, and check the estimate fields." }, { status: 400 });
  if (lead.website) return Response.json({ success: true, emailSent: false });

  const address = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!allowAddress(address)) return Response.json({ error: "Too many requests. Please try again in an hour." }, { status: 429 });
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) return Response.json({ error: "Email requests are not configured yet. Please contact the site owner." }, { status: 503 });

  const report = estimateWorkload(lead.lines);
  const origin = (process.env.NEXT_PUBLIC_SITE_URL || request.nextUrl.origin).replace(/\/$/, "");
  const reportUrl = `${origin}/report/${createShareToken(lead.lines)}`;
  try {
    const stored = await fetch(`${supabaseUrl.replace(/\/$/, "")}/rest/v1/workload_leads`, {
      method: "POST",
      headers: { "content-type": "application/json", apikey: serviceKey, authorization: `Bearer ${serviceKey}`, Prefer: "return=minimal" },
      body: JSON.stringify({
        email: lead.email,
        company: lead.company,
        role: lead.role,
        team_size: lead.teamSize,
        current_monthly_usd: report.currentMonthlyCost,
        monthly_savings_usd: report.monthlySavings,
        annual_savings_usd: report.annualSavings,
        shared_report_url: reportUrl,
        consented_at: new Date().toISOString(),
        marketing_consented_at: lead.marketingConsent ? new Date().toISOString() : null,
      }),
      signal: AbortSignal.timeout(8_000),
      cache: "no-store",
    });
    if (!stored.ok) return Response.json({ error: "We could not save your request. Please try again later." }, { status: 502 });
  } catch { return Response.json({ error: "Lead storage is unavailable. Please try again later." }, { status: 502 }); }

  const resendKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!resendKey || !from) return Response.json({ success: true, emailSent: false });
  try {
    const sent = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${resendKey}` },
      body: JSON.stringify({
        from,
        to: [lead.email],
        subject: "Your Tokenwise LLM cost estimate",
        text: `Your requested estimate is ready.\n\nCurrent estimated spend: $${report.currentMonthlyCost.toFixed(2)} per month.\nPossible estimated savings: $${report.monthlySavings.toFixed(2)} per month ($${report.annualSavings.toFixed(2)} per year).\n\nView your estimate: ${reportUrl}\n\nThese are estimates, not guaranteed savings. Verify prices and terms with each provider. This email confirms your request; it does not verify ownership of the email address.${lead.marketingConsent ? "\n\nYou separately opted in to occasional Credex updates." : ""}`,
      }),
      signal: AbortSignal.timeout(8_000),
      cache: "no-store",
    });
    return Response.json({ success: true, emailSent: sent.ok });
  } catch { return Response.json({ success: true, emailSent: false }); }
}
