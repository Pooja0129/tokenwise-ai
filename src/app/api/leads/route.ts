import { NextRequest } from "next/server";

type LeadRequest = {
  email: string;
  company?: string;
  role?: string;
  teamSize?: string;
  monthlySavings: number;
  annualSavings: number;
  auditId: string;
  website?: string;
  storageConsent: boolean;
  marketingConsent: boolean;
};

const requestsByAddress = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const validTeamSizes = new Set(["", "1-5", "6-20", "21-50", "51-200", "201+"]);

function validLead(value: unknown): LeadRequest | null {
  if (!value || typeof value !== "object") return null;
  const input = value as Record<string, unknown>;
  if (typeof input.email !== "string" || input.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) return null;
  if (typeof input.monthlySavings !== "number" || !Number.isFinite(input.monthlySavings) || input.monthlySavings < 0) return null;
  if (typeof input.annualSavings !== "number" || !Number.isFinite(input.annualSavings) || input.annualSavings < 0) return null;
  if (typeof input.auditId !== "string" || !/^[a-zA-Z0-9-]{8,80}$/.test(input.auditId)) return null;
  if (input.storageConsent !== true || typeof input.marketingConsent !== "boolean") return null;
  if (typeof input.teamSize === "string" && !validTeamSizes.has(input.teamSize)) return null;
  return {
    email: input.email.trim().toLowerCase(),
    company: typeof input.company === "string" ? input.company.trim().slice(0, 120) : "",
    role: typeof input.role === "string" ? input.role.trim().slice(0, 80) : "",
    teamSize: typeof input.teamSize === "string" ? input.teamSize : "",
    monthlySavings: Math.round(input.monthlySavings * 100) / 100,
    annualSavings: Math.round(input.annualSavings * 100) / 100,
    auditId: input.auditId,
    website: typeof input.website === "string" ? input.website.slice(0, 300) : "",
    storageConsent: true,
    marketingConsent: input.marketingConsent,
  };
}

function rateLimited(key: string): boolean {
  const now = Date.now();
  for (const [address, entry] of requestsByAddress) if (entry.resetAt <= now) requestsByAddress.delete(address);
  const current = requestsByAddress.get(key);
  if (!current || current.resetAt <= now) {
    requestsByAddress.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  current.count += 1;
  return current.count > MAX_PER_WINDOW;
}

export async function POST(request: NextRequest) {
  let raw: unknown;
  try { raw = await request.json(); } catch { return Response.json({ error: "Invalid request." }, { status: 400 }); }
  const lead = validLead(raw);
  if (!lead) return Response.json({ error: "Enter a valid email and agree to the requested audit confirmation." }, { status: 400 });
  if (lead.website) return Response.json({ success: true, emailSent: false });
  const address = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(address)) return Response.json({ error: "Too many requests. Please try again later." }, { status: 429 });

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) return Response.json({ error: "Lead storage is not configured yet. Please contact the site owner." }, { status: 503 });
  try {
    const stored = await fetch(`${supabaseUrl.replace(/\/$/, "")}/rest/v1/audit_leads`, {
      method: "POST",
      headers: { "content-type": "application/json", apikey: serviceKey, authorization: `Bearer ${serviceKey}`, Prefer: "return=minimal" },
      body: JSON.stringify({
        email: lead.email,
        company: lead.company || null,
        role: lead.role || null,
        team_size: lead.teamSize || null,
        monthly_savings_usd: lead.monthlySavings,
        annual_savings_usd: lead.annualSavings,
        audit_id: lead.auditId,
        consented_at: new Date().toISOString(),
        marketing_consented_at: lead.marketingConsent ? new Date().toISOString() : null,
      }),
    });
    if (!stored.ok) return Response.json({ error: "We could not store your request. Please try again later." }, { status: 502 });
  } catch {
    return Response.json({ error: "Lead storage is temporarily unavailable." }, { status: 502 });
  }

  let emailSent = false;
  const resendKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (resendKey && from) {
    try {
      const sent = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${resendKey}` },
        body: JSON.stringify({
          from,
          to: [lead.email],
          subject: "Your Tokenwise AI spend audit",
          text: `Your audit request is recorded. Based on the figures you entered, possible savings are $${lead.monthlySavings.toFixed(2)} per month ($${lead.annualSavings.toFixed(2)} per year). This is an estimate, not a guaranteed saving. Verify prices and terms with each vendor.${lead.marketingConsent ? " You opted in to occasional Credex updates about relevant savings opportunities and major product updates." : " You did not opt in to Credex marketing updates."}`,
        }),
      });
      emailSent = sent.ok;
    } catch { emailSent = false; }
  }
  return Response.json({ success: true, emailSent });
}
