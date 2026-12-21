# Product metrics

## North Star

**Monthly verified workload reviews:** completed estimates in a month where the user checks the assumptions and confirms that at least one model or cost lever is worth a real-world test. This is closer to product value than raw visits or AI calls. It is not a claim of realized savings.

## Input metrics

1. **Estimate completion rate:** completed estimates divided by estimate starts. A low rate can point to a confusing token-count form or an unreliable intake fallback.
2. **Assumption verification rate:** users who edit or explicitly confirm inferred request/token values divided by completed estimates. This measures whether the output feels understandable and credible.
3. **Candidate validation intent:** users who say they will test a lower-cost model or routing split divided by completed estimates, segmented by task and quality tier.
4. **Consented follow-up rate:** optional, if report lead capture is implemented and consented. Do not pressure users with low savings or call an estimate a qualified lead without validation.

## Initial instrumentation plan

The current app has no analytics instrumentation. If added, record privacy-minimized events such as `estimate_started`, `intake_requested`, `intake_fallback`, `line_added`, `estimate_completed`, `candidate_reviewed`, and `share_created`. Avoid recording raw prompt text, emails, or provider credentials in analytics. Keep AI usage counters separate from product behavior metrics.

## Pivot and decision rules

After 30 real workload-owner interviews and 100 completed estimates, review whether users can explain their token assumptions and whether they trust the pricing/quality caveats. If completion is below 30%, simplify inputs first. If more than 20% of interviewed users dispute a price or tier placement, pause acquisition and fix sources or tier reasoning. If fewer than 10% of completed estimates produce a candidate users actually test, interview users about missing quality, latency, or integration information before adding more model rows. These are initial thresholds, not measured baselines.
