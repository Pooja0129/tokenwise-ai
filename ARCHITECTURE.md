# Architecture

## System diagram

```mermaid
flowchart LR
  U[Founder or engineering lead] --> F[Next.js subscription form]
  F --> E[Deterministic audit engine]
  C[Published vendor plan catalogue] --> E
  E --> R[Per-tool findings and savings estimate]
  R --> S[Share URL: tool, plan, seats, no contact fields]
  R --> A[Summary API]
  A -->|optional API key| L[Anthropic Messages API]
  A -->|key absent or request fails| T[Template summary]
  R --> LC[Lead form with consent and honeypot]
  LC --> LR[Rate-limited lead API]
  LR --> DB[(Supabase audit_leads)]
  LR --> EM[Resend confirmation email]
```

## Data flow

1. The user enters each subscription, published plan, billable seats, active seats, actual per-seat invoice price, and must-have team and usage features.
2. `src/lib/audit-engine.ts` validates values, calculates current monthly spend, estimates avoidable seat or plan cost, and compares same-category alternatives only when the user opts into evaluating one.
3. Results show per-tool action/reason, monthly and annual estimates, vendor price source, and limitations. No fixed Credex discount is invented.
4. The summary endpoint receives only anonymized plan and savings fields. It uses Anthropic when configured and otherwise returns a fixed template.
5. A share URL contains a random audit identifier plus base64url-encoded tool, plan, seat, and feature inputs. It contains no email or company name. Base64 is encoding, not encryption; anyone with the link can read those inputs.
6. Lead submission sends email/company/role/team-size/consent and audit savings to the server. The API validates, honeypot-checks, applies best-effort in-memory rate limiting, stores through a server-only Supabase key, and optionally sends a Resend email.

## Stack decisions

- Next.js App Router and React keep the prototype in one deployable web application.
- The audit rules are deterministic and visible. LLM output is restricted to a short explanatory paragraph and never decides eligibility or savings.
- Direct REST calls avoid extra runtime SDK dependencies for Anthropic, Supabase, and Resend.
- Pricing is a dated local catalogue with direct vendor sources. The user-entered invoice price takes precedence for current spend.
- Share and calculation flows do not require an account; lead capture is optional and consent-based.

## If this handled 10,000 audits/day

- Move public audit data to a short-lived, random, server-side record rather than putting inputs in URLs; add signed, expiring share tokens and deletion controls.
- Replace the in-memory IP limiter with a shared Redis/edge limiter and bot controls.
- Add a managed job queue for summary generation and retries, explicit cost limits, and a provider circuit breaker.
- Separate catalogue updates from deployments, add freshness alerts and a review/approval trail for every price change.
- Add dashboards for latency, summary fallback rate, lead delivery status, error rate, and consent/audit trails; partition and retention-manage lead records.
- Load-test database indexes, use idempotency keys for lead submission, and add backup/restore drills and a data deletion process.

## Known boundaries

Prices are US list prices and the MVP is not invoice-connected. Seats and price are user-entered. Plan equivalence, contract terms, credits, cancellation effects, tax, and variable usage need human verification. Deploy credentials, production backend credentials, interviews, and date-spread work history are not available from the local project alone.
