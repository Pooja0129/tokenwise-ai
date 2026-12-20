# Tokenwise AI

Tokenwise is an AI software subscription audit prototype for founders and engineering/operations leads. It compares plan seat costs, flags inactive seats, evaluates lower tiers against declared needs, and presents same-category alternatives as candidates that require human review. It does not audit API token usage or claim that alternatives are equivalent.

## Run locally

Use Node.js 24 and npm. From the project folder:

```bash
npm ci
npm run dev
```

Open `http://localhost:3000`. Run `npm test`, `npm run lint`, and `npm run build` before release.

## Environment setup

Copy `.env.example` to `.env.local` and add the secrets needed for the features you intend to run. `.env*` is ignored by Git.

- Set `NEXT_PUBLIC_SITE_URL` to the public site origin when deploying so social-card image URLs use the correct domain.

- `ANTHROPIC_API_KEY` enables the optional ~100-word personalized summary. The app falls back to a template on a missing key or API failure.
- `SUPABASE_URL` and `SUPABASE_SECRET_KEY` enable lead storage. Apply `supabase/schema.sql` first. The older `SUPABASE_SERVICE_ROLE_KEY` is supported as a fallback. Keep either key server-side and out of browser code.
- `RESEND_API_KEY` and `RESEND_FROM_EMAIL` enable confirmation mail. The sender domain must be verified in Resend.

If Supabase is not configured, lead submissions return a configuration error rather than pretending that a lead was saved. If Resend is not configured, a stored lead is accepted but the app explains that email is unavailable.

## Product behavior

- The audit uses published US-dollar list prices from [`PRICING_DATA.md`](PRICING_DATA.md); current monthly per-seat amount can be edited to match an invoice.
- The deterministic engine is in `src/lib/audit-engine.ts`.
- The optional LLM prompt and fallback behavior are documented in [`PROMPTS.md`](PROMPTS.md).
- Share URLs contain tool, plan, seat, price, optional renewal date, and estimate inputs, but no company or contact fields. They are encoded, not encrypted; anyone with the URL can read those values. Renewal dates do not trigger reminders.
- Lead capture requires consent for the requested confirmation; Credex marketing consent is separate and optional. Contact data is stored only server-side. Read [`src/app/privacy/page.tsx`](src/app/privacy/page.tsx) before public launch.

## Project documents

- [`ARCHITECTURE.md`](ARCHITECTURE.md): system diagram, data flow, choices, scale plan.
- [`DEVLOG.md`](DEVLOG.md): honest partial log; full seven-day and multi-date history is not complete.
- [`REFLECTION.md`](REFLECTION.md): draft that needs the owner's truthful self-ratings and review.
- [`TESTS.md`](TESTS.md): test list and limits.
- [`PRICING_DATA.md`](PRICING_DATA.md): official sources and check date for every catalogue price.
- [`GTM.md`](GTM.md), [`UNIT_ECONOMICS.md`](UNIT_ECONOMICS.md), [`LANDING_COPY.md`](LANDING_COPY.md), [`METRICS.md`](METRICS.md): draft entrepreneurial materials.
- [`CUSTOMER_CONVERSATIONS.md`](CUSTOMER_CONVERSATIONS.md): interview script and blank evidence template; no interviews are claimed complete.

## Decisions and limitations

Calculations use deterministic rules; AI is limited to explanatory text. Alternatives are not assumed equal. Credex credits are not priced in the calculator because no public rate is documented here. Variable usage charges, taxes, negotiated rates, contracts, cancellation terms, and local-currency conversion are not included. The current lead rate limit is in-memory and should be replaced with shared edge/Redis storage before public traffic. See the architecture and privacy documents for launch gaps.

## Deployment

The app can be deployed as a Next.js application (for example on Vercel). Configure the environment variables in the host, apply the Supabase schema, verify the Resend sender, and check the production URL and share preview. No public deployment has been performed by this project yet.
