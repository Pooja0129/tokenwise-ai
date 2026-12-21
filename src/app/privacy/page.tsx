import Link from "next/link";

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-12 text-slate-900">
      <Link href="/" className="text-sm font-semibold text-emerald-800 underline">← Tokenwise</Link>
      <h1 className="mt-5 text-3xl font-bold">Privacy details</h1>
      <p className="mt-4 text-sm leading-7 text-slate-700">The current calculator does not connect to provider accounts or send workload data to a provider API. Cost estimates run in your browser using the model prices included with the app. If you choose “Save on this device,” the workload inputs are stored in this browser’s local storage and stay on this device until you clear them or browser data.</p>
      <p className="mt-4 text-sm leading-7 text-slate-700">The current workload calculator does not ask for contact details, save reports to a server, send email, or create individual public report links. Those features are not part of this current app version.</p>
      <p className="mt-4 text-sm leading-7 text-slate-700">This is assignment-project privacy copy and must be reviewed by the project owner before public launch. It is not legal advice.</p>
    </main>
  );
}
