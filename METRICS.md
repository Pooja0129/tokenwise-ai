# Product metrics

## North Star

**Monthly verified, consented optimization opportunities (MVCO):** the count of completed audits in a month where a user confirms that at least one finding is relevant and voluntarily requests follow-up. This measures usefulness and a legitimate next step for a B2B lead-generation tool. It excludes anonymous opens, unverified estimated savings, and contacts submitted without consent.

## Three input metrics

1. **Audit completion rate:** completed audits divided by audit starts. A low rate suggests the form is too long, the plan catalogue is incomplete, or users cannot find invoice details.
2. **Finding confirmation rate:** users who say at least one finding deserves review divided by completed audits. Segment by rule type (unused seat, same-vendor plan, alternative) to identify bad recommendations.
3. **Consented follow-up rate:** consented leads divided by completed audits, segmented by savings band. A high rate is not automatically good if users feel pressured or the low-savings path manufactures urgency.

## First instrumentation

Record privacy-minimized events: `audit_started`, `tool_added`, `audit_completed`, `finding_viewed`, `share_created`, `lead_consent_checked`, and `lead_submitted`. Keep email and company fields out of product analytics. Store the audit ID and savings band only where needed to reconcile lead delivery. Measure source, plan, app version, and result band; do not store raw invoices.

## Pivot trigger

After 30 genuine interviews and 100 completed audits, revisit the product if fewer than 5% of completed audits produce a consented follow-up **and** interviews say the recommendations are not actionable. If the completion rate is below 30%, first simplify inputs. If findings are often disputed, fix the rules and source freshness before changing acquisition. These thresholds are initial decision rules, not observed baselines.
