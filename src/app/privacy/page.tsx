import Link from "next/link";

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-12 text-slate-900">
      <Link href="/" className="text-sm font-semibold text-emerald-800 underline">← Tokenwise AI</Link>
      <h1 className="mt-5 text-3xl font-bold">Privacy details</h1>
      <p className="mt-4 text-sm leading-7 text-slate-700">This prototype does not connect to AI vendor accounts or inspect login and usage history; you enter the seat and price information yourself. Audit calculations run in your browser. A share link contains selected tool and plan identifiers, seat counts, price inputs, any renewal dates entered, and audit totals; it excludes company name and email. The link is encoded, not encrypted. Anyone with it can read the included values. Renewal dates are shown in the audit only; no reminders are sent.</p>
      <p className="mt-4 text-sm leading-7 text-slate-700">If you submit the optional email form, the server stores your email and any company, role, team size, savings estimate, audit identifier, required confirmation consent time, and—only if selected—marketing-consent time in the configured Supabase database. The email is used to send the audit confirmation. Credex updates are optional and require a separate opt-in.</p>
      <p className="mt-4 text-sm leading-7 text-slate-700">An optional audit summary may send anonymized plan names, actions, and estimated amounts to Anthropic’s API when the site operator configures an API key. Contact data is not included in that summary request. Configure retention, access, and deletion workflows before launching publicly.</p>
      <p className="mt-4 text-sm leading-7 text-slate-700">This is assignment-project privacy copy and must be reviewed by the project owner before public launch. It is not legal advice.</p>
    </main>
  );
}
