# Tokenwise

Tokenwise is an early LLM API cost estimator for engineers and founders who want to understand the token cost of their workloads. Enter a model, monthly request volume, and average input/output tokens to calculate a transparent estimate using public USD list prices.

## Live demo

- Deployed app: [Tokenwise](https://tokenwise-ai-two.vercel.app)
- Public repository: [GitHub](https://github.com/Pooja0129/tokenwise-ai)
- Screenshots: add at least three current screenshots before submission.
- Demo video: add a short walkthrough link before submission.

## Quick start

Requires Node.js 24 and npm.

```bash
npm ci
npm run dev
```

Open `http://localhost:3000`. The calculator currently works without API keys or a database connection. Its estimate runs deterministically in the browser from the model catalogue in `src/lib/llm-catalogue.ts`.

## Environment variables

No environment variables are required for the current workload calculator. Lead storage, transactional email, and plain-English AI intake are not implemented in this current slice.

## Decisions

1. Use deterministic TypeScript for arithmetic so the same inputs always produce the same estimate.
2. Show the published model price source next to each selected model so users can check the rate.
3. Label less expensive models as candidates to evaluate instead of claiming they will meet a user's quality bar.
4. Save draft inputs in the user's browser, with no account required.
5. Apply a 50% batch discount only to eligible requests for providers with a published batch rate; leave caching out until cache refresh costs can be modeled.

## Current scope and gaps

The calculator is the first product slice: manual workload input, monthly/annual list-price cost, a batch savings estimate for supported providers, and a short list of lower-priced candidates. It does not yet calculate model quality fit, prompt caching, routing savings, or committed capacity. Plain-English LLM intake, report persistence and public share URLs, transactional email, abuse protection, complete benchmark citations, and the assignment's remaining evidence documents are still to be completed. Do not present those as implemented.

## Price notes

Prices are USD list-rate snapshots checked on 2026-12-21. They are not quotes. Some providers have time-of-day rates, temporary rates, preview models, or input thresholds, all of which need clearer handling before the final submission. See [`PRICING_SOURCES.md`](PRICING_SOURCES.md).

## Deployment

The app is deployed at [tokenwise-ai-two.vercel.app](https://tokenwise-ai-two.vercel.app). Pushes to the connected GitHub `main` branch trigger Vercel deployment. Verify the live workload flow after deploying changes.
