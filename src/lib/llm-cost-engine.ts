import { getModel, LLM_MODELS, type LlmModel, type ModelTier } from "./llm-catalogue.ts";

export type TaskType = "chat" | "classification" | "summarization" | "code" | "rag" | "agentic";
export type QualityNeed = "frontier" | "good-enough" | "cheapest";

export type WorkloadLine = {
  id: string;
  modelId: string;
  requestsPerMonth: number;
  inputTokensPerRequest: number;
  outputTokensPerRequest: number;
  taskType: TaskType;
  qualityNeed: QualityNeed;
  repeatedPrefixPercent: number;
  cacheHitPercent: number;
  cacheRefreshesPerMonth: number;
  batchEligiblePercent: number;
  routingEligiblePercent: number;
};

export type WorkloadFinding = {
  line: WorkloadLine;
  model: LlmModel;
  recommendedModel: LlmModel | null;
  currentMonthlyCost: number;
  downgradeSavingsMonthly: number;
  routingSavingsMonthly: number;
  batchSavingsMonthly: number;
  monthlyCostAfterBatch: number;
  cacheSavingsMonthly: number;
  monthlyCostAfterBatchAndCache: number;
  committedCapacitySavingsMonthly: number;
  monthlyCostAfterAll: number;
  lowerCostCandidates: Array<{ model: LlmModel; monthlyCost: number }>;
};

export type WorkloadReport = {
  findings: WorkloadFinding[];
  currentMonthlyCost: number;
  currentAnnualCost: number;
  downgradeSavingsMonthly: number;
  routingSavingsMonthly: number;
  batchSavingsMonthly: number;
  monthlyCostAfterBatch: number;
  cacheSavingsMonthly: number;
  monthlyCostAfterBatchAndCache: number;
  committedCapacitySavingsMonthly: number;
  monthlyCostAfterAll: number;
  monthlySavings: number;
  annualSavings: number;
};

const MAX_REQUESTS = 1_000_000_000;
const MAX_TOKENS = 10_000_000;
export const COMMITTED_CAPACITY_DISCOUNT_PERCENT = 20;

const tierRank: Record<ModelTier, number> = { small: 0, "mid-tier": 1, frontier: 2 };
const taskQualityFloors: Record<TaskType, Record<QualityNeed, ModelTier>> = {
  chat: { frontier: "frontier", "good-enough": "mid-tier", cheapest: "small" },
  classification: { frontier: "frontier", "good-enough": "small", cheapest: "small" },
  summarization: { frontier: "frontier", "good-enough": "small", cheapest: "small" },
  code: { frontier: "frontier", "good-enough": "mid-tier", cheapest: "small" },
  rag: { frontier: "frontier", "good-enough": "mid-tier", cheapest: "small" },
  agentic: { frontier: "frontier", "good-enough": "mid-tier", cheapest: "small" },
};

export function minimumTierFor(taskType: TaskType, qualityNeed: QualityNeed): ModelTier {
  return taskQualityFloors[taskType][qualityNeed];
}

export function validateWorkloadLine(line: WorkloadLine): void {
  if (!getModel(line.modelId)) throw new Error("Choose a supported current model.");
  const integers = [line.requestsPerMonth, line.inputTokensPerRequest, line.outputTokensPerRequest];
  if (!integers.every(Number.isSafeInteger)) throw new Error("Requests and token counts must be whole numbers.");
  if (line.requestsPerMonth < 1 || line.requestsPerMonth > MAX_REQUESTS) throw new Error("Requests per month must be between 1 and 1 billion.");
  if (line.inputTokensPerRequest < 0 || line.inputTokensPerRequest > MAX_TOKENS) throw new Error("Input tokens must be between 0 and 10 million per request.");
  if (line.outputTokensPerRequest < 0 || line.outputTokensPerRequest > MAX_TOKENS) throw new Error("Output tokens must be between 0 and 10 million per request.");
  if (![line.repeatedPrefixPercent, line.cacheHitPercent, line.batchEligiblePercent, line.routingEligiblePercent].every((value) => Number.isFinite(value) && value >= 0 && value <= 100)) throw new Error("Percentages must be from 0 to 100.");
  if (!Number.isSafeInteger(line.cacheRefreshesPerMonth) || line.cacheRefreshesPerMonth < 0 || line.cacheRefreshesPerMonth > line.requestsPerMonth) throw new Error("Cache refreshes must be a whole number no greater than requests per month.");
  if (!(line.taskType in taskQualityFloors)) throw new Error("Choose a supported task type.");
  if (!(line.qualityNeed in taskQualityFloors[line.taskType])) throw new Error("Choose a quality requirement.");
}

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function costForRequests(line: WorkloadLine, model: LlmModel, requests: number): number {
  return requests * (line.inputTokensPerRequest * model.inputPerMillion + line.outputTokensPerRequest * model.outputPerMillion) / 1_000_000;
}

function estimatedPool(line: WorkloadLine, model: LlmModel, requests: number) {
  const baseCost = costForRequests(line, model, requests);
  const batchSavings = model.batchDiscountPercent
    ? baseCost * (line.batchEligiblePercent / 100) * (model.batchDiscountPercent / 100)
    : 0;
  const onlineRequests = requests * (1 - line.batchEligiblePercent / 100);
  const prefixPerRequest = line.inputTokensPerRequest * line.repeatedPrefixPercent / 100;
  const prefixEligible = !model.cacheMinimumPrefixTokens || prefixPerRequest >= model.cacheMinimumPrefixTokens;
  const refreshes = Math.min(onlineRequests, line.cacheRefreshesPerMonth * requests / line.requestsPerMonth);
  const onlinePrefixTokens = onlineRequests * prefixPerRequest;
  const writeTokens = Math.min(onlinePrefixTokens, refreshes * prefixPerRequest);
  const readTokens = Math.max(0, onlinePrefixTokens - writeTokens) * line.cacheHitPercent / 100;
  const readSavings = model.cachedInputPerMillion !== undefined && prefixEligible
    ? readTokens * (model.inputPerMillion - model.cachedInputPerMillion) / 1_000_000
    : 0;
  const writeExtraCost = prefixEligible
    ? writeTokens * model.inputPerMillion * ((model.cacheWriteMultiplier ?? 1) - 1) / 1_000_000
    : 0;
  return {
    baseCost,
    batchSavings,
    cacheSavings: Math.max(-baseCost, readSavings - writeExtraCost),
  };
}

export function estimateMonthlyCost(line: WorkloadLine, model: LlmModel = getModel(line.modelId)!): number {
  validateWorkloadLine(line);
  return roundMoney(costForRequests(line, model, line.requestsPerMonth));
}

export function estimateBatchSavings(line: WorkloadLine, model: LlmModel = getModel(line.modelId)!): number {
  validateWorkloadLine(line);
  return roundMoney(estimatedPool(line, model, line.requestsPerMonth).batchSavings);
}

export function estimateCacheSavings(line: WorkloadLine, model: LlmModel = getModel(line.modelId)!): number {
  validateWorkloadLine(line);
  return roundMoney(estimatedPool(line, model, line.requestsPerMonth).cacheSavings);
}

export function estimateWorkload(lines: WorkloadLine[]): WorkloadReport {
  if (!Array.isArray(lines) || lines.length < 1 || lines.length > 12) throw new Error("Add between 1 and 12 workload lines.");
  const findings = lines.map((line): WorkloadFinding => {
    validateWorkloadLine(line);
    const model = getModel(line.modelId)!;
    const minimumTier = minimumTierFor(line.taskType, line.qualityNeed);
    const compatible = LLM_MODELS.filter((candidate) => tierRank[candidate.tier] >= tierRank[minimumTier]);
    const lowerCostCandidates = compatible
      .filter((candidate) => candidate.id !== model.id)
      .map((candidate) => ({ model: candidate, monthlyCost: estimateMonthlyCost(line, candidate) }))
      .filter((candidate) => candidate.monthlyCost < estimateMonthlyCost(line, model))
      .sort((a, b) => a.monthlyCost - b.monthlyCost);
    const recommendedModel = lowerCostCandidates[0]?.model ?? null;
    const optimizedModel = recommendedModel ?? model;
    const currentMonthlyCost = estimateMonthlyCost(line, model);
    const switchedBaseCost = costForRequests(line, optimizedModel, line.requestsPerMonth);
    const downgradeSavingsMonthly = Math.max(0, currentMonthlyCost - roundMoney(switchedBaseCost));

    // Routing is an additional scenario: the stated easy-request share uses the cheapest small model.
    // It only applies when the selected quality policy allows small models for this task.
    const routeModel = line.qualityNeed !== "frontier"
      ? LLM_MODELS.filter((candidate) => candidate.tier === "small")
        .sort((a, b) => costForRequests(line, a, 1) - costForRequests(line, b, 1))[0]
      : undefined;
    const routeRequests = routeModel && routeModel.id !== optimizedModel.id
      ? Math.round(line.requestsPerMonth * line.routingEligiblePercent / 100)
      : 0;
    const mainRequests = line.requestsPerMonth - routeRequests;
    const mainPool = estimatedPool(line, optimizedModel, mainRequests);
    const routedPool = routeModel ? estimatedPool(line, routeModel, routeRequests) : { baseCost: 0, batchSavings: 0, cacheSavings: 0 };
    const routedBaseCost = mainPool.baseCost + routedPool.baseCost;
    const routingSavingsMonthly = Math.max(0, roundMoney(switchedBaseCost - routedBaseCost));
    const batchSavingsMonthly = roundMoney(mainPool.batchSavings + routedPool.batchSavings);
    const monthlyCostAfterBatch = roundMoney(routedBaseCost - batchSavingsMonthly);
    const cacheSavingsMonthly = roundMoney(mainPool.cacheSavings + routedPool.cacheSavings);
    const monthlyCostAfterBatchAndCache = Math.max(0, roundMoney(monthlyCostAfterBatch - cacheSavingsMonthly));
    const committedCapacitySavingsMonthly = roundMoney(monthlyCostAfterBatchAndCache * COMMITTED_CAPACITY_DISCOUNT_PERCENT / 100);
    const monthlyCostAfterAll = Math.max(0, roundMoney(monthlyCostAfterBatchAndCache - committedCapacitySavingsMonthly));
    return {
      line,
      model,
      recommendedModel,
      currentMonthlyCost,
      downgradeSavingsMonthly,
      routingSavingsMonthly,
      batchSavingsMonthly,
      monthlyCostAfterBatch,
      cacheSavingsMonthly,
      monthlyCostAfterBatchAndCache,
      committedCapacitySavingsMonthly,
      monthlyCostAfterAll,
      lowerCostCandidates: lowerCostCandidates.slice(0, 3),
    };
  });
  const sum = (pick: (finding: WorkloadFinding) => number) => roundMoney(findings.reduce((total, finding) => total + pick(finding), 0));
  const currentMonthlyCost = sum((finding) => finding.currentMonthlyCost);
  const downgradeSavingsMonthly = sum((finding) => finding.downgradeSavingsMonthly);
  const routingSavingsMonthly = sum((finding) => finding.routingSavingsMonthly);
  const batchSavingsMonthly = sum((finding) => finding.batchSavingsMonthly);
  const monthlyCostAfterBatch = sum((finding) => finding.monthlyCostAfterBatch);
  const cacheSavingsMonthly = sum((finding) => finding.cacheSavingsMonthly);
  const monthlyCostAfterBatchAndCache = sum((finding) => finding.monthlyCostAfterBatchAndCache);
  const committedCapacitySavingsMonthly = sum((finding) => finding.committedCapacitySavingsMonthly);
  const monthlyCostAfterAll = sum((finding) => finding.monthlyCostAfterAll);
  const monthlySavings = roundMoney(Math.max(0, currentMonthlyCost - monthlyCostAfterAll));
  return {
    findings,
    currentMonthlyCost,
    currentAnnualCost: roundMoney(currentMonthlyCost * 12),
    downgradeSavingsMonthly,
    routingSavingsMonthly,
    batchSavingsMonthly,
    monthlyCostAfterBatch,
    cacheSavingsMonthly,
    monthlyCostAfterBatchAndCache,
    committedCapacitySavingsMonthly,
    monthlyCostAfterAll,
    monthlySavings,
    annualSavings: roundMoney(monthlySavings * 12),
  };
}
