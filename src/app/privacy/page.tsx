import Link from "next/link";

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-12 text-slate-900">
      <Link href="/" className="text-sm font-semibold text-emerald-800 underline">← Tokenwise</Link>
      <h1 className="mt-5 text-3xl font-bold">Privacy details</h1>
      <p className="mt-4 text-sm leading-7 text-slate-700">Manual cost estimates run in your browser using the model prices included with the app. Tokenwise does not connect to your provider accounts. If you choose “Save on this device,” the workload inputs are stored in this browser’s local storage until you clear them or browser data.</p>
      <p className="mt-4 text-sm leading-7 text-slate-700">If you press the plain-English intake button, the description you entered is sent to OpenAI so it can prepare editable workload fields. Do not include secrets, personal data, or confidential prompts. Tokenwise does not intentionally store that description. The intake has size, output, per-IP, and shared daily request limits; manual entry remains available if it is disabled or unavailable. Check OpenAI’s API data policy before using sensitive information.</p>
      <p className="mt-4 text-sm leading-7 text-slate-700">If you submit the estimate email form, Tokenwise stores your email address, any optional company/role/team-size details, estimate totals, and consent choices in a private Supabase table. When Resend is configured, the app sends a receipt with a link to the estimate. This receipt does not verify ownership of the email address. The optional Credex updates checkbox is separate from the estimate request.</p>
      <p className="mt-4 text-sm leading-7 text-slate-700">When you create a public result link, it encodes your workload inputs in the URL. Anyone with that link can view the models, volumes, assumptions, and estimate. Tokenwise does not save that report on a server. Do not share a link containing workload information you want to keep private.</p>
      <p className="mt-4 text-sm leading-7 text-slate-700">This is assignment-project privacy copy and must be reviewed by the project owner before public launch. It is not legal advice.</p>
    </main>
  );
}
