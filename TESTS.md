# TESTS

Run all automated tests with:

```bash
npm test
```

## Cost-engine tests

`tests/llm-cost-engine.test.ts` covers current monthly/annual price math, task-specific tier filtering, classification tier rules, batch-share savings, cache savings on non-batch traffic, easy-request routing, committed-capacity scenario, sequential savings reconciliation, invalid routing percentages, and multi-line aggregation.

## Intake validation tests

`tests/workload-intake-schema.test.ts` validates accepted one- and multi-line outputs, rejects unknown model IDs, invalid task and quality labels, out-of-range or fractional numeric values, too many lines, malformed notes, and non-object responses. These test deterministic schema validation; they do not call the OpenAI API.

## Legacy tests

`tests/audit-engine.test.ts` covers the earlier subscription audit engine and is retained as regression coverage for that dormant route. It is not evidence that the LLM calculator or live intake API works.

The suite must be run in CI and on a clean checkout. Live OpenAI/Supabase configuration, deployed behavior, price freshness, real workload quality, email, and Lighthouse are not established by these tests.
