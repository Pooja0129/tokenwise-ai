# Quality benchmark context

Tokenwise displays Artificial Analysis Intelligence Index (AAI) v5.1 scores beside exact model matches in the lower-cost candidate list. Scores are out of 100. They provide broad benchmark context only; they are not a pass/fail threshold or a prediction of performance on a user's workload.

## Scores included

| Model | Score | Evaluated effort | Model source |
| --- | ---: | --- | --- |
| GPT-6.3 Astra | 61 | Max | [Artificial Analysis model page](https://artificialanalysis.ai/models/gpt-6-3-astra) |
| GPT-6.2 Sol | 54 | Max | [Artificial Analysis model page](https://artificialanalysis.ai/models/gpt-6-2-sol) |
| GPT-6 Luna | 24 | Max | [Artificial Analysis model page](https://artificialanalysis.ai/models/gpt-6-luna) |
| Claude Fable 5.2 | 62 | Max | [Artificial Analysis model page](https://artificialanalysis.ai/models/claude-fable-5-2) |
| Claude Sonnet 5.5 | 52 | Max | [Artificial Analysis model page](https://artificialanalysis.ai/models/claude-sonnet-5-5) |
| Claude Haiku 5.5 | 34 | Max | [Artificial Analysis model page](https://artificialanalysis.ai/models/claude-haiku-5-5) |
| Gemini 4 Carbon | 55 | High | [Artificial Analysis model page](https://artificialanalysis.ai/models/gemini-4-carbon) |
| Mistral Large 4 | 24 | High | [Artificial Analysis model page](https://artificialanalysis.ai/models/mistral-large-4-preview) |
| Mistral 5 Flash | 37 | Max | [Artificial Analysis model page](https://artificialanalysis.ai/models/mistral-5-0-flash) |
| Mistral 5 Nano | 33 | Max | [Artificial Analysis model page](https://artificialanalysis.ai/models/mistral-5-0-nano) |
| DeepSeek V4.1 Flash | 38 | Max | [Artificial Analysis model page](https://artificialanalysis.ai/models/deepseek-v4-1-flash) |
| Inkling 2 Small | 28 | Default | [Artificial Analysis model page](https://artificialanalysis.ai/models/inkling-2-small) |

The index combines nine evaluations: AA-Briefcase v1.1, AutomationBench-AA 1.5, Terminal-Bench 4.1, FrontierCode-AA 2.0, AA-Omniscience v1.1, GDP.pdf v1.1, HLE-Diamond, FrontierPhysics, and Terminal-Bench-Science 0.1. The [v5.1 release and methodology notes](https://artificialanalysis.ai/articles/artificial-analysis-intelligence-index-v5-1) describe the index and its evaluation setup.

## Interpretation and limitations

- Effort settings differ by model (max, high, or default), so scores are not a perfectly controlled head-to-head comparison.
- Models without a score shown in the current index, or hosted variants without an exact match, are marked “No matched score in AA Index v5.1.” No score is inferred from a similarly named model.
- The index is broad and may not represent a specific task, prompt, latency requirement, language, safety need, or production configuration.
- Benchmark snapshots and model versions can change. Confirm the linked source and test the exact provider/model configuration against representative examples before switching.
- A lower price and a benchmark score do not establish that a candidate meets a user's quality requirement.
