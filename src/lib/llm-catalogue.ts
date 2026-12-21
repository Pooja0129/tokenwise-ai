export type ProviderId = "openai" | "anthropic" | "google" | "mistral" | "deepseek" | "together";
export type ModelTier = "frontier" | "mid-tier" | "small";
export type QualityEvidence = {
  index: string;
  score: number;
  effort: string;
  url: string;
};

export type LlmModel = {
  id: string;
  provider: ProviderId;
  name: string;
  tier: ModelTier;
  inputPerMillion: number;
  outputPerMillion: number;
  batchDiscountPercent?: number;
  cachedInputPerMillion?: number;
  cacheWriteMultiplier?: number;
  cacheMinimumPrefixTokens?: number;
  qualityEvidence?: QualityEvidence;
  pricingUrl: string;
  note?: string;
};

export const PROVIDERS: Array<{ id: ProviderId; name: string }> = [
  { id: "openai", name: "OpenAI" },
  { id: "anthropic", name: "Anthropic" },
  { id: "google", name: "Google Gemini" },
  { id: "mistral", name: "Mistral" },
  { id: "deepseek", name: "DeepSeek" },
  { id: "together", name: "Together AI · hosted models" },
];

// Public USD list prices per 1M tokens, checked 2026-12-21.
// Provider list pricing changes often; each model links to its official source.
export const LLM_MODELS: LlmModel[] = [
  { id: "gpt-6.3-astra", provider: "openai", name: "GPT-6.3 Astra", tier: "frontier", inputPerMillion: 8, outputPerMillion: 40, batchDiscountPercent: 50, cachedInputPerMillion: 0.4, cacheWriteMultiplier: 1.25, cacheMinimumPrefixTokens: 1024, qualityEvidence: { index: "Artificial Analysis Intelligence Index v5.1", score: 61, effort: "max", url: "https://artificialanalysis.ai/models/gpt-6-3-astra" }, pricingUrl: "https://developers.openai.com/api/docs/pricing" },
  { id: "gpt-6.2-sol", provider: "openai", name: "GPT-6.2 Sol", tier: "mid-tier", inputPerMillion: 2, outputPerMillion: 10, batchDiscountPercent: 50, cachedInputPerMillion: 0.1, cacheWriteMultiplier: 1.25, cacheMinimumPrefixTokens: 1024, qualityEvidence: { index: "Artificial Analysis Intelligence Index v5.1", score: 54, effort: "max", url: "https://artificialanalysis.ai/models/gpt-6-2-sol" }, pricingUrl: "https://developers.openai.com/api/docs/pricing" },
  { id: "gpt-6-luna", provider: "openai", name: "GPT-6 Luna", tier: "small", inputPerMillion: 0.1, outputPerMillion: 0.5, batchDiscountPercent: 50, cachedInputPerMillion: 0.01, cacheWriteMultiplier: 1.25, cacheMinimumPrefixTokens: 1024, qualityEvidence: { index: "Artificial Analysis Intelligence Index v5.1", score: 24, effort: "max", url: "https://artificialanalysis.ai/models/gpt-6-luna" }, pricingUrl: "https://developers.openai.com/api/docs/pricing" },
  { id: "claude-fable-5.2", provider: "anthropic", name: "Claude Fable 5.2", tier: "frontier", inputPerMillion: 8, outputPerMillion: 40, batchDiscountPercent: 50, cachedInputPerMillion: 0.2, cacheWriteMultiplier: 1.25, cacheMinimumPrefixTokens: 512, qualityEvidence: { index: "Artificial Analysis Intelligence Index v5.1", score: 62, effort: "max", url: "https://artificialanalysis.ai/models/claude-fable-5-2" }, pricingUrl: "https://platform.claude.com/docs/en/about-claude/pricing" },
  { id: "claude-sonnet-5.5", provider: "anthropic", name: "Claude Sonnet 5.5", tier: "mid-tier", inputPerMillion: 2, outputPerMillion: 10, batchDiscountPercent: 50, cachedInputPerMillion: 0.1, cacheWriteMultiplier: 1.25, cacheMinimumPrefixTokens: 512, qualityEvidence: { index: "Artificial Analysis Intelligence Index v5.1", score: 52, effort: "max", url: "https://artificialanalysis.ai/models/claude-sonnet-5-5" }, pricingUrl: "https://platform.claude.com/docs/en/about-claude/pricing" },
  { id: "claude-haiku-5.5", provider: "anthropic", name: "Claude Haiku 5.5", tier: "small", inputPerMillion: 0.1, outputPerMillion: 0.5, batchDiscountPercent: 50, cachedInputPerMillion: 0.01, cacheWriteMultiplier: 1.25, cacheMinimumPrefixTokens: 512, qualityEvidence: { index: "Artificial Analysis Intelligence Index v5.1", score: 34, effort: "max", url: "https://artificialanalysis.ai/models/claude-haiku-5-5" }, pricingUrl: "https://platform.claude.com/docs/en/about-claude/pricing" },
  { id: "gemini-4-carbon", provider: "google", name: "Gemini 4 Carbon", tier: "frontier", inputPerMillion: 4, outputPerMillion: 20, batchDiscountPercent: 50, qualityEvidence: { index: "Artificial Analysis Intelligence Index v5.1", score: 55, effort: "high", url: "https://artificialanalysis.ai/models/gemini-4-carbon" }, pricingUrl: "https://ai.google.dev/gemini-api/docs/pricing" },
  { id: "gemini-3.8-flash", provider: "google", name: "Gemini 3.8 Flash", tier: "mid-tier", inputPerMillion: 0.75, outputPerMillion: 3.75, batchDiscountPercent: 50, pricingUrl: "https://ai.google.dev/gemini-api/docs/pricing", note: "Current price through Dec 31, 2026." },
  { id: "gemini-3.5-flash-lite", provider: "google", name: "Gemini 3.5 Flash-Lite", tier: "small", inputPerMillion: 0.3, outputPerMillion: 2.5, batchDiscountPercent: 50, pricingUrl: "https://ai.google.dev/gemini-api/docs/pricing" },
  { id: "mistral-large-4", provider: "mistral", name: "Mistral Large 4", tier: "frontier", inputPerMillion: 0.7, outputPerMillion: 2.1, batchDiscountPercent: 50, cachedInputPerMillion: 0.07, cacheWriteMultiplier: 1, cacheMinimumPrefixTokens: 64, qualityEvidence: { index: "Artificial Analysis Intelligence Index v5.1", score: 24, effort: "high", url: "https://artificialanalysis.ai/models/mistral-large-4-preview" }, pricingUrl: "https://docs.mistral.ai/inference/pricing" },
  { id: "mistral-5-flash", provider: "mistral", name: "Mistral 5 Flash", tier: "mid-tier", inputPerMillion: 0.21, outputPerMillion: 0.6, batchDiscountPercent: 50, cachedInputPerMillion: 0.021, cacheWriteMultiplier: 1, cacheMinimumPrefixTokens: 64, qualityEvidence: { index: "Artificial Analysis Intelligence Index v5.1", score: 37, effort: "max", url: "https://artificialanalysis.ai/models/mistral-5-0-flash" }, pricingUrl: "https://docs.mistral.ai/resources/release-notes/2026-12-17-mistral-5-nano-and-flash-public-preview", note: "Public preview; pricing may change." },
  { id: "mistral-5-nano", provider: "mistral", name: "Mistral 5 Nano", tier: "small", inputPerMillion: 0.105, outputPerMillion: 0.3, batchDiscountPercent: 50, cachedInputPerMillion: 0.0105, cacheWriteMultiplier: 1, cacheMinimumPrefixTokens: 64, qualityEvidence: { index: "Artificial Analysis Intelligence Index v5.1", score: 33, effort: "max", url: "https://artificialanalysis.ai/models/mistral-5-0-nano" }, pricingUrl: "https://docs.mistral.ai/resources/release-notes/2026-12-17-mistral-5-nano-and-flash-public-preview", note: "Public preview; pricing may change." },
  { id: "deepseek-v4-pro", provider: "deepseek", name: "DeepSeek V4 Pro", tier: "frontier", inputPerMillion: 1.32, outputPerMillion: 3.96, cachedInputPerMillion: 0.044, cacheWriteMultiplier: 1, pricingUrl: "https://api-docs.deepseek.com/quick_start/pricing/", note: "Peak rate; off-peak price is lower." },
  { id: "deepseek-v4-flash", provider: "deepseek", name: "DeepSeek V4.1 Flash", tier: "small", inputPerMillion: 0.3, outputPerMillion: 1.2, cachedInputPerMillion: 0.006, cacheWriteMultiplier: 1, qualityEvidence: { index: "Artificial Analysis Intelligence Index v5.1", score: 38, effort: "max", url: "https://artificialanalysis.ai/models/deepseek-v4-1-flash" }, pricingUrl: "https://api-docs.deepseek.com/quick_start/pricing/", note: "Peak rate; off-peak price is lower." },
  { id: "together-muse-spark-open", provider: "together", name: "Muse Spark Open 816B A42B", tier: "frontier", inputPerMillion: 1.25, outputPerMillion: 4.25, pricingUrl: "https://www.together.ai/pricing" },
  { id: "together-deepseek-v4-flash", provider: "together", name: "DeepSeek V4.1 Flash 1017", tier: "mid-tier", inputPerMillion: 0.3, outputPerMillion: 1.2, pricingUrl: "https://www.together.ai/pricing" },
  { id: "together-inkling-2-small", provider: "together", name: "Inkling 2 Small", tier: "small", inputPerMillion: 0.3, outputPerMillion: 1, qualityEvidence: { index: "Artificial Analysis Intelligence Index v5.1", score: 28, effort: "default", url: "https://artificialanalysis.ai/models/inkling-2-small" }, pricingUrl: "https://www.together.ai/pricing" },
];

export function getModel(id: string): LlmModel | undefined {
  return LLM_MODELS.find((model) => model.id === id);
}

export function getModelsForProvider(provider: ProviderId): LlmModel[] {
  return LLM_MODELS.filter((model) => model.provider === provider);
}
