# Model tiers and recommendation rules

The estimator uses broad catalogue tiers to filter cheaper alternatives. The tiers are screening rules, not proof that two models are interchangeable. Artificial Analysis Intelligence Index v5.1 scores are linked where an exact model match exists; scores are broad composite context and effort settings differ. See [`QUALITY_SOURCES.md`](QUALITY_SOURCES.md) for scores, methodology, and limits.

## Task-specific minimum tier

| Task | Must stay frontier | Good enough is fine | Cheapest that works |
| --- | --- | --- | --- |
| Chat assistant | Frontier | Mid-tier | Small |
| Classification / extraction | Frontier | Small | Small |
| Summarization | Frontier | Small | Small |
| Code generation | Frontier | Mid-tier | Small |
| RAG / Q&A | Frontier | Mid-tier | Small |
| Agentic / multi-step | Frontier | Mid-tier | Small |

These floors are Tokenwise product assumptions. They reflect the lower tolerance for mistakes in code, retrieval, and multi-step work, and the narrower outputs in classification and summarization. Users still need to evaluate representative tasks and set their own bar.

## Catalogue placements

| Provider | Frontier | Mid-tier | Small | Placement evidence and judgment |
| --- | --- | --- | --- | --- |
| OpenAI | GPT-6.3 Astra | GPT-6.2 Sol | GPT-6 Luna | Provider's [API pricing catalogue](https://developers.openai.com/api/docs/pricing); the family positions the flagship, general model, and lower-priced model. Exact benchmark links are in the code catalogue. |
| Anthropic | Claude Fable 5.2 | Claude Sonnet 5.5 | Claude Haiku 5.5 | Provider's [Claude pricing page](https://platform.claude.com/docs/en/about-claude/pricing) and model family naming. |
| Google | Gemini 4 Carbon | Gemini 3.8 Flash | Gemini 3.5 Flash-Lite | Provider's [Gemini pricing page](https://ai.google.dev/gemini-api/docs/pricing), which describes model families and price levels. |
| Mistral | Mistral Large 4 | Mistral 5 Flash | Mistral 5 Nano | [Mistral pricing](https://docs.mistral.ai/inference/pricing) and [Mistral 5 preview notes](https://docs.mistral.ai/resources/release-notes/2026-12-17-mistral-5-nano-and-flash-public-preview). Preview status is shown in the catalogue. |
| DeepSeek | DeepSeek V4 Pro | None listed | DeepSeek V4.1 Flash | [DeepSeek pricing](https://api-docs.deepseek.com/quick_start/pricing/). This catalogue lacks a separate mid-tier model, so the mid-tier slot is intentionally empty. |
| Together AI hosted models | Muse Spark Open 816B A42B | DeepSeek V4.1 Flash 1017 | Inkling 2 Small | [Together AI pricing](https://www.together.ai/pricing). Hosted variants are separate catalogue entries; no benchmark is borrowed from another hosting provider unless the exact model is matched. |

Some provider sources price models without publishing a formal tier. Those placements are explicit product judgment based on provider family positioning, model size/name, and the listed benchmark evidence where available. A model with no matched benchmark remains eligible according to its documented catalogue tier, with that missing evidence shown in the UI.

## Selection and savings

1. Filter alternatives to the minimum tier for the selected task and quality requirement.
2. Show the three lowest-cost compatible alternatives, with their price and benchmark context where available.
3. Use the cheapest compatible lower-priced alternative as the model-change scenario. If none exists, show no downgrade recommendation.
4. If a user states that some requests are easy and can use a small model, estimate routing for only that share when the quality choice is not “Must stay frontier.” This is an assumption to validate, not an automatic deployment recommendation.
5. Apply batch to the stated eligible share, then cache only to online traffic, then show an illustrative 20% committed-capacity discount on the remaining amount. The committed discount is a scenario from the assignment, not a vendor quote.

The results apply these levers in sequence. This avoids adding savings from overlapping request pools. The actual provider's cache rules, batch eligibility, rate limits, quality, and contract terms must be checked before a production change.
