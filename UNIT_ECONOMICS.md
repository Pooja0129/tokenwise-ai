# Unit economics (working hypothesis)

Tokenwise is a free audit and lead-generation surface. The possible business value is a consented conversation with a startup that is evaluating AI infrastructure credits. No conversion rate, average transaction value, gross margin, or Credex discount is asserted here because the project has no observed funnel or deal data yet.

## Funnel model

Let `V` be qualified visits, `c` the completed-audit rate, `l` the consented-lead rate among completed audits, `q` the fraction of leads that qualify, `w` the fraction of qualified leads that become customers, and `G` the contribution margin per won customer. Expected monthly contribution is:

`V × c × l × q × w × G − variable service cost − acquisition cost`

At 100 qualified visits, an illustrative scenario might use `c=30%`, `l=20%`, `q=30%`, `w=20%`, and a hypothetical `G=$500`. That yields 0.36 expected wins and $180 expected contribution before costs. Every input is an assumption, not measured traction or a forecast. It shows why interviews and actual referral conversion matter more than a high page-view count.

## Cost drivers

- Hosting and database reads/writes per audit.
- Anthropic summary calls when configured; cap output tokens, cache only where safe, and use the template fallback.
- Resend transactional email volume and deliverability monitoring.
- Human time reviewing qualified leads and confirming credit eligibility.
- Support, privacy requests, pricing refresh, and abuse handling.

## Measurement and decision

Track service cost per completed audit, consent rate, qualified-lead rate, sales follow-up time, and realized contribution after any credit transaction. Once 30 real interviews and 100 completed audits exist, replace assumptions with cohort data. Consider a pivot if users do not trust plan-fit reasoning or if fewer than 5% of completed audits produce a consented lead; do not optimize toward lead volume at the expense of honest low-savings results.
