# Pricing sources

Snapshot checked 2026-12-21. Prices below are USD per 1 million input and output tokens. The estimator uses standard text input/output prices and models a 50% batch discount for eligible OpenAI, Anthropic, Google Gemini, and Mistral requests. It does not apply caching, volume, regional, or enterprise rates.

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

The annual estimate is monthly cost multiplied by 12. Estimates are rounded to cents. Batch savings are `list-price monthly cost × eligible request share × provider batch discount`; the current supported discount is 50%. This assumes the stated share can use the provider's batch product and wait up to 24 hours. DeepSeek and Together AI batch savings are not included. Provider pricing can change; users should follow the official source before making a purchasing decision.
