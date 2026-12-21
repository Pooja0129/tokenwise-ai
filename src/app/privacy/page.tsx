import Link from "next/link";

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-12 text-slate-900">
      <Link href="/" className="text-sm font-semibold text-emerald-800 underline">← Tokenwise</Link>
      <h1 className="mt-5 text-3xl font-bold">Privacy details</h1>
      <p className="mt-4 text-sm leading-7 text-slate-700">Manual cost estimates run in your browser using the model prices included with the app. Tokenwise does not connect to your provider accounts. If you choose “Save on this device,” the workload inputs are stored in this browser’s local storage until you clear them or browser data.</p>
      <p className="mt-4 text-sm leading-7 text-slate-700">If you press the plain-English intake button, the description you entered is sent to OpenAI so it can prepare editable workload fields. Do not include secrets, personal data, or confidential prompts. Tokenwise does not intentionally store that description. The intake has size, output, per-IP, and shared daily request limits; manual entry remains available if it is disabled or unavailable. Check OpenAI’s API data policy before using sensitive information.</p>
      <p className="mt-4 text-sm leading-7 text-slate-700">The current estimator does not ask for contact details, save reports on a server, send email, or create individual public result links. Those features are not part of this current app version.</p>
      <p className="mt-4 text-sm leading-7 text-slate-700">This is assignment-project privacy copy and must be reviewed by the project owner before public launch. It is not legal advice.</p>
    </main>
  );
}
