# TESTS

Automated tests are in `tests/audit-engine.test.ts` and use Node's built-in `node:test` and `node:assert` modules. They cover seat/plan savings, team-control guardrails, alternative opt-in, zero active seats, and invalid seat counts. Run with `npm test`.

These tests cover calculation behavior only. They do not prove vendor prices are still current, that an alternative is equivalent, that Supabase/Resend credentials work, or that a production deployment is healthy.
