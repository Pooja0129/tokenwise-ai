# Architecture

## System diagram

```mermaid
flowchart LR
  U[Engineer or founder] --> F[Next.js workload form]
  U -->|optional plain-English description| API[Workload intake route]
  API --> V[Input bounds and per-IP throttle]
  V --> B[(Supabase atomic daily budget)]
  B -->|slot available| O[OpenAI Responses API]
  O --> S[Runtime schema validation]
  S -->|valid draft| F
  S -->|failure or no key| M[Manual form remains available]
  F --> E[Deterministic cost engine]
  C[Public model/pricing catalogue] --> E
  E --> R[Per-line estimate and savings breakdown]
```

## Data flow and trust boundaries

1. Manual form inputs include provider/model, requests/month, average input/output tokens, task type, quality need, repeated-prefix share, expected cache hit rate, refresh count, batch-eligible share, and optional easy-request routing share.
2. With an explicit button press, the browser sends only the free-text description to `/api/workload-intake`. The endpoint limits description size, throttles by IP, claims a shared daily slot from Supabase, and calls the OpenAI Responses API with a fixed output cap. No contact fields or report data are sent.
3. The server parses the JSON against the current model catalogue and deterministic workload validator. A malformed response is rejected. The user sees inferred fields and can edit them before any estimate is calculated. No fallback values are silently calculated as facts.
4. Deterministic TypeScript calculates current model cost, tier-compatible model change, routing on the user's stated easy-request share, batch savings, cache savings on online traffic, and then a hypothetical 20% committed-capacity discount on the remaining spend.
5. Model-change candidates are filtered by task-specific minimum quality tier. Benchmark links are broad evidence only; the UI asks users to test their own workload.
6. Manual calculations and saved drafts run in the browser. Drafts are stored in local storage only when the user selects “Save on this device.” The current estimator has no server-side report persistence, public report URL, email lead flow, or report-specific Open Graph image.

## Stack choices

- Next.js App Router and React provide one deployable app with a server-only intake endpoint.
- Plain TypeScript handles arithmetic and schema validation without a runtime schema package.
- OpenAI Responses is used only for opt-in free-text extraction. It cannot set price, savings, or final recommendations.
- Supabase Postgres holds only a UTC-date counter for the shared 50-request daily intake cap. The service key is server-only and the table has no public policies.
- Provider prices and tier assumptions are versioned in `src/lib/llm-catalogue.ts`; citations and caveats are documented beside them.

## Cost, latency, and abuse controls

- Maximum free-text input: 6,000 characters.
- Maximum generated output: 1,200 tokens.
- Per-IP process-local throttle: 8 requests per hour.
- Shared atomic cap: 50 model requests per UTC day across app instances. The endpoint refuses to call OpenAI if Supabase budget claims are unavailable.
- Request timeout: 20 seconds. Invalid JSON, unknown model IDs, invalid numbers, and invalid task/quality labels fail closed to manual entry.
- The intake model is fixed to GPT-6.2 Sol so the documented token-price assumption for the daily cap is bounded. Recheck the rate before changing the model or cap.
- The per-IP counter is process-local and can reset during serverless scaling; the atomic shared daily cap is the authoritative global limit.

## What changes at 10,000 reports per day

The current app does not persist reports. If shareable reports are added, store compact report snapshots with random IDs, expiry, deletion controls, and no contact fields; cache generated social images. Keep the atomic AI budget in Postgres or move it to a managed rate-limit service with equivalent global semantics. Add idempotency, queueing only if latency requires it, observability for AI usage and fallback rate, pricing freshness alerts, and database retention policies. Load-test the storage and email path before accepting that volume.

## Known limitations

The shared budget counts calls, not provider-reported dollars; its ceiling is based on the fixed model, maximum input size/output tokens, and current published rates. Pricing can change. Per-IP throttling is best-effort. Task tiers, easy-request share, cache hit rates, batch eligibility, and committed capacity are user assumptions, not provider integrations or quality guarantees.
