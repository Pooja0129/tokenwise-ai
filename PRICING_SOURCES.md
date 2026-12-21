# Pricing sources

Snapshot checked 2026-12-21. Prices below are USD per 1 million input and output tokens. The estimator uses standard text input/output prices, models a 50% batch discount for eligible OpenAI, Anthropic, Google Gemini, and Mistral requests, and includes prompt-cache rates for OpenAI, Anthropic, Mistral, and DeepSeek. It does not apply volume or regional rates, and it excludes cache storage charges.

| Provider / model | Input | Output | Official source and pricing notes |
| --- | ---: | ---: | --- |
| OpenAI GPT-6.3 Astra | $8.00 | $40.00 | [OpenAI API pricing](https://developers.openai.com/api/docs/pricing); batch rates are 50% off. |
| OpenAI GPT-6.2 Sol | $2.00 | $10.00 | [OpenAI API pricing](https://developers.openai.com/api/docs/pricing); batch rates are 50% off. |
| OpenAI GPT-6 Luna | $0.10 | $0.50 | [OpenAI API pricing](https://developers.openai.com/api/docs/pricing); batch rates are 50% off. |
| Anthropic Claude Fable 5.2 | $8.00 | $40.00 | [Claude Platform pricing](https://platform.claude.com/docs/en/about-claude/pricing); Message Batches use 50% pricing. |
| Anthropic Claude Sonnet 5.5 | $2.00 | $10.00 | [Claude Platform pricing](https://platform.claude.com/docs/en/about-claude/pricing); Message Batches use 50% pricing. |
| Anthropic Claude Haiku 5.5 | $0.10 | $0.50 | [Claude Platform pricing](https://platform.claude.com/docs/en/about-claude/pricing); Message Batches use 50% pricing. Prompts above 100,000 tokens have a higher rate and need separate modeling. |
| Google Gemini 4 Carbon | $4.00 | $20.00 | [Gemini API pricing](https://ai.google.dev/gemini-api/docs/pricing); batch rates are 50% off. |
| Google Gemini 3.8 Flash | $0.75 | $3.75 | [Gemini API pricing](https://ai.google.dev/gemini-api/docs/pricing); batch rates are 50% off. Temporary rate through 2026-12-31, then $1.50 / $7.50. |
| Google Gemini 3.5 Flash-Lite | $0.30 | $2.50 | [Gemini API pricing](https://ai.google.dev/gemini-api/docs/pricing); batch rates are 50% off. |
| Mistral Large 4 | $0.70 | $2.10 | [Mistral API pricing](https://docs.mistral.ai/inference/pricing); [Batch API](https://docs.mistral.ai/inference/batch-processing) rates are 50% off. |
| Mistral 5 Flash | $0.21 | $0.60 | [Mistral release notes](https://docs.mistral.ai/resources/release-notes/2026-12-17-mistral-5-nano-and-flash-public-preview); public preview; [Batch API](https://docs.mistral.ai/inference/batch-processing) rates are 50% off. |
| Mistral 5 Nano | $0.105 | $0.30 | [Mistral release notes](https://docs.mistral.ai/resources/release-notes/2026-12-17-mistral-5-nano-and-flash-public-preview); public preview; [Batch API](https://docs.mistral.ai/inference/batch-processing) rates are 50% off. |
| DeepSeek V4 Pro | $1.32 | $3.96 | [DeepSeek API pricing](https://api-docs.deepseek.com/quick_start/pricing/); peak rate; off-peak is lower. |
| DeepSeek V4.1 Flash | $0.30 | $1.20 | [DeepSeek API pricing](https://api-docs.deepseek.com/quick_start/pricing/); peak rate; off-peak is lower. |
| Together AI Muse Spark Open 816B A42B | $1.25 | $4.25 | [Together AI pricing](https://www.together.ai/pricing) |
| Together AI DeepSeek V4.1 Flash 1017 | $0.30 | $1.20 | [Together AI pricing](https://www.together.ai/pricing) |
| Together AI Inkling 2 Small | $0.30 | $1.00 | [Together AI pricing](https://www.together.ai/pricing) |

## Calculation

For one workload line:

`monthly cost = requests per month × (input tokens per request × input price + output tokens per request × output price) ÷ 1,000,000`

The annual estimate is monthly cost multiplied by 12. Estimates are rounded to cents. Batch savings are `list-price monthly cost × eligible request share × provider batch discount`; the current supported discount is 50%. This assumes the stated share can use the provider's batch product and wait up to 24 hours. DeepSeek and Together AI batch savings are not included.

## Prompt-cache assumptions

The cache estimate is based on the non-batch share only, to avoid crediting the same request with both batch and cache savings. The user supplies the stable prefix share, expected cache hit rate after cache writes, and cache refreshes per month. The model uses published cached-input rates. OpenAI and Anthropic cache writes are priced at 1.25× standard input for the modeled default write lifetime (30 minutes for OpenAI and 5 minutes for Anthropic). Mistral and DeepSeek cache misses are modeled at the standard input rate, with no cache-write premium. Minimum prefix thresholds are applied for OpenAI (1,024 tokens) and Anthropic/Mistral (512/64 tokens). Cache matches and hits are best-effort and must be confirmed from provider usage.

| Provider / model | Cached input per 1M tokens | Write price model | Official source |
| --- | ---: | --- | --- |
| OpenAI GPT-6.3 Astra | $0.40 | 1.25× input (30m) | [OpenAI pricing](https://developers.openai.com/api/docs/pricing), [prompt caching](https://developers.openai.com/api/docs/guides/prompt-caching) |
| OpenAI GPT-6.2 Sol | $0.10 | 1.25× input (30m) | [OpenAI pricing](https://developers.openai.com/api/docs/pricing), [prompt caching](https://developers.openai.com/api/docs/guides/prompt-caching) |
| OpenAI GPT-6 Luna | $0.01 | 1.25× input (30m) | [OpenAI pricing](https://developers.openai.com/api/docs/pricing), [prompt caching](https://developers.openai.com/api/docs/guides/prompt-caching) |
| Anthropic Claude Fable 5.2 | $0.20 | 1.25× input (5m) | [Claude pricing](https://platform.claude.com/docs/en/about-claude/pricing), [prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) |
| Anthropic Claude Sonnet 5.5 | $0.10 | 1.25× input (5m) | [Claude pricing](https://platform.claude.com/docs/en/about-claude/pricing), [prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) |
| Anthropic Claude Haiku 5.5 | $0.01 | 1.25× input (5m) | [Claude pricing](https://platform.claude.com/docs/en/about-claude/pricing), [prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) |
| Mistral Large 4 | $0.07 | Standard rate on cache miss | [Mistral prompt caching](https://docs.mistral.ai/inference/conversations/advanced/prompt-caching) |
| Mistral 5 Flash | $0.021 | Standard rate on cache miss | [Mistral prompt caching](https://docs.mistral.ai/inference/conversations/advanced/prompt-caching) |
| Mistral 5 Nano | $0.0105 | Standard rate on cache miss | [Mistral prompt caching](https://docs.mistral.ai/inference/conversations/advanced/prompt-caching) |
| DeepSeek V4 Pro | $0.044 peak | Standard rate on cache miss | [DeepSeek pricing](https://api-docs.deepseek.com/quick_start/pricing/) |
| DeepSeek V4.1 Flash | $0.006 peak | Standard rate on cache miss | [DeepSeek pricing](https://api-docs.deepseek.com/quick_start/pricing/) |

For each cacheable prefix, estimated savings are cache-read savings minus any premium on refresh writes. The expected hit-rate is applied to repeat-prefix tokens after refresh writes. Google Gemini caching is not estimated because cached input/storage treatment is distinct and cache storage is not modeled here. Together AI cache pricing is not estimated.

Provider pricing can change; users should follow the official source before making a purchasing decision.
