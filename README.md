# Tokenwise

Tokenwise estimates monthly LLM API spend from request volume and input/output tokens, then shows lower-priced models and cost levers worth testing. It is for engineers and founders who want to inspect assumptions before changing a workload.

## Live app and source

- Deployed app: [Tokenwise](https://tokenwise-ai-two.vercel.app)
- Public repository: [github.com/Pooja0129/tokenwise-ai](https://github.com/Pooja0129/tokenwise-ai)
- Current screenshots: **add at least three before submission**.
- Walkthrough video: **record and add its link before submission**.

## Quick start

Requires Node.js 24 and npm.

```bash
npm ci
npm run dev
```

Open `http://localhost:3000`. Manual workload calculation works without API keys or a database. The arithmetic is deterministic TypeScript in `src/lib/llm-cost-engine.ts`.

## Optional ChatGPT intake setup

The user can describe workloads in plain English and review editable fields before calculation. This uses the OpenAI Responses API from a server route; an API key is never sent to the browser. ChatGPT intake is optional. Manual entry continues to work when OpenAI is unavailable.

1. Copy `.env.example` to `.env.local`.
2. Add `OPENAI_API_KEY` to `.env.local` and to Vercel Production variables.
3. Add `SUPABASE_URL` and a server-only `SUPABASE_SECRET_KEY` (or legacy service-role key) in the same places. These are required for the shared daily request cap.
4. Run `supabase/workload-intake-budget.sql` in the Supabase SQL Editor once.
5. Redeploy after changing Vercel variables and test the intake with a non-sensitive sample.

The intake limits descriptions to 6,000 characters, responses to 1,200 output tokens, requests to 8 per IP per hour, and total calls to 50 per UTC day through an atomic Supabase counter. There is no API call if the global budget service is missing or unavailable. The daily request cap is designed to keep the fixed GPT-6.2 Sol example below the assignment's $5/day ceiling at the listed prices; recheck pricing before changing the intake model or limits.

## Estimate email setup

The results page can store a consented estimate request and send a receipt through Resend. Run `supabase/workload-leads.sql` in Supabase, then configure `RESEND_API_KEY` and a verified `RESEND_FROM_EMAIL` in Vercel. `SUPABASE_URL` and the server-only `SUPABASE_SECRET_KEY` are also required. The email confirms the request; it does not verify ownership of the email address. The optional Credex marketing checkbox is separate from the required estimate-confirmation consent. Until Resend is configured, the request can be stored but no email is sent.

## Decisions and trade-offs

1. Keep all cost calculations deterministic; use the LLM only to turn a description into fields for review.
2. Make the AI call opt-in and server-side. If configuration or schema validation fails, return to manual entry without calculating from an invalid result.
3. Filter lower-priced options by task-specific quality tier and label the remaining benchmark evidence as broad context, not a guarantee.
4. Apply model change, routing, batch, cache, and a hypothetical capacity discount in sequence so overlapping request savings are not added twice.
5. Use a shared Supabase daily call counter plus per-IP throttling and strict input/output bounds to limit AI cost and abuse.

## Important files

- [`ARCHITECTURE.md`](ARCHITECTURE.md): system flow, data boundaries, and scale plan.
- [`PRICING_SOURCES.md`](PRICING_SOURCES.md): model prices, source URLs, and cache assumptions.
- [`MODEL_TIERS.md`](MODEL_TIERS.md): task-specific quality floors and model placement reasoning.
- [`QUALITY_SOURCES.md`](QUALITY_SOURCES.md): benchmark citations and limitations.
- [`PROMPTS.md`](PROMPTS.md): intake prompt, output shape, and validation decisions.
- [`TESTS.md`](TESTS.md): automated test inventory and run command.
- [`BUILD_LOG.md`](BUILD_LOG.md): dated work log; owner must complete the remaining days/hours honestly.
- [`RETRO.md`](RETRO.md): reflection draft requiring the owner's review and self-ratings.

## Current limits and remaining submission work

Price estimates use the local USD catalogue; the app does not read provider usage or invoices. Quality tiers and routing percentages are assumptions that need evaluation on representative requests. Caching and batch behavior may vary by provider, region, and workload. The committed-capacity figure is an illustrative flat 20% scenario, not a quote.

Estimate lead capture and email receipt are implemented but require the Supabase table and Resend environment variables above. The email is a receipt, not an email-ownership verification flow. The estimator creates a public result URL by encoding workload inputs in the link; anyone with the link can view those inputs and the estimate. The report is not saved server-side, and the share link contains no email or company name. Dynamic Open Graph images are generated from the shared report. Add three current screenshots, a short walkthrough video, the remaining honest work-log entries, completed reflection, and three real customer conversations before treating the submission as complete. No interview content or hours should be invented.

## Checks

```bash
npm run lint
npm test
npm run build
```

GitHub Actions runs lint, tests, and build on pushes to `main` and pull requests. Before submission, confirm the remote run is green and verify the deployed Lighthouse mobile scores: Performance at least 85, Accessibility at least 90, and Best Practices at least 90.
## 📸 Application Screenshots

### Landing Page
![Landing Page](public/Screenshots/landing-page.png)

### Workload Configuration
![Workload Configuration](public/Screenshots/workload-configuration.png)

### Cost Estimation
![Cost Estimation](public/Screenshots/cost-estimation.png)

### Model Recommendations
![Model Recommendations](public/Screenshots/model-recommendations.png)

### Multi-Workload Optimization
![Multi-Workload Optimization](public/Screenshots/multi-workload-optimization.png)


## 🎥 Project Demo

Watch the complete TokenWise AI demonstration:

[▶ Watch TokenWise AI Demo](https://drive.google.com/file/d/1jv-GHD8cHjIUeGJ4dZbwXAx75-oKKOHw/view?usp=drive_link)
