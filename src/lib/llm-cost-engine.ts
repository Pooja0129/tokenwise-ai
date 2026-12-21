import { getModel, LLM_MODELS, type LlmModel } from "./llm-catalogue.ts";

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
  batchEligiblePercent: number;
};

export type WorkloadFinding = {
  line: WorkloadLine;
  model: LlmModel;
  currentMonthlyCost: number;
  batchSavingsMonthly: number;
  monthlyCostAfterBatch: number;
  lowerCostCandidates: Array<{ model: LlmModel; monthlyCost: number }>;
};

export type WorkloadReport = {
  findings: WorkloadFinding[];
  currentMonthlyCost: number;
  currentAnnualCost: number;
  batchSavingsMonthly: number;
  monthlyCostAfterBatch: number;
  annualCostAfterBatch: number;
};

const MAX_REQUESTS = 1_000_000_000;
const MAX_TOKENS = 10_000_000;

export function validateWorkloadLine(line: WorkloadLine): void {
  if (!getModel(line.modelId)) throw new Error("Choose a supported current model.");
  const integers = [line.requestsPerMonth, line.inputTokensPerRequest, line.outputTokensPerRequest];
  if (!integers.every(Number.isSafeInteger)) throw new Error("Requests and token counts must be whole numbers.");
  if (line.requestsPerMonth < 1 || line.requestsPerMonth > MAX_REQUESTS) throw new Error("Requests per month must be between 1 and 1 billion.");
  if (line.inputTokensPerRequest < 0 || line.inputTokensPerRequest > MAX_TOKENS) throw new Error("Input tokens must be between 0 and 10 million per request.");
  if (line.outputTokensPerRequest < 0 || line.outputTokensPerRequest > MAX_TOKENS) throw new Error("Output tokens must be between 0 and 10 million per request.");
  if (!Number.isFinite(line.batchEligiblePercent) || line.batchEligiblePercent < 0 || line.batchEligiblePercent > 100) throw new Error("Batch-eligible percentage must be from 0 to 100.");
  if (!["chat", "classification", "summarization", "code", "rag", "agentic"].includes(line.taskType)) throw new Error("Choose a supported task type.");
  if (!["frontier", "good-enough", "cheapest"].includes(line.qualityNeed)) throw new Error("Choose a quality requirement.");
}

export function estimateMonthlyCost(line: WorkloadLine, model: LlmModel = getModel(line.modelId)!): number {
  validateWorkloadLine(line);
  const input = line.requestsPerMonth * line.inputTokensPerRequest * model.inputPerMillion / 1_000_000;
  const output = line.requestsPerMonth * line.outputTokensPerRequest * model.outputPerMillion / 1_000_000;
  return Math.round((input + output) * 100) / 100;
}

export function estimateBatchSavings(line: WorkloadLine, model: LlmModel = getModel(line.modelId)!): number {
  validateWorkloadLine(line);
  if (!model.batchDiscountPercent || line.batchEligiblePercent === 0) return 0;
  const listCost = estimateMonthlyCost(line, model);
  const savings = listCost * (line.batchEligiblePercent / 100) * (model.batchDiscountPercent / 100);
  return Math.round(savings * 100) / 100;
}

export function estimateWorkload(lines: WorkloadLine[]): WorkloadReport {
  if (!Array.isArray(lines) || lines.length < 1 || lines.length > 12) throw new Error("Add between 1 and 12 workload lines.");
  const findings = lines.map((line): WorkloadFinding => {
    const model = getModel(line.modelId)!;
    const currentMonthlyCost = estimateMonthlyCost(line, model);
    const batchSavingsMonthly = estimateBatchSavings(line, model);
    // Until task-specific benchmark tiers are documented, these are explicitly
    // alternatives to evaluate, not recommendations that meet a quality bar.
    const lowerCostCandidates: Array<{ model: LlmModel; monthlyCost: number }> = [];
    for (const candidate of LLM_MODELS) {
      if (candidate.id === model.id) continue;
      const monthlyCost = estimateMonthlyCost(line, candidate);
      if (monthlyCost < currentMonthlyCost) lowerCostCandidates.push({ model: candidate, monthlyCost });
    }
    lowerCostCandidates.sort((a, b) => a.monthlyCost - b.monthlyCost);
    return { line, model, currentMonthlyCost, batchSavingsMonthly, monthlyCostAfterBatch: Math.round((currentMonthlyCost - batchSavingsMonthly) * 100) / 100, lowerCostCandidates: lowerCostCandidates.slice(0, 3) };
  });
  const currentMonthlyCost = Math.round(findings.reduce((sum, item) => sum + item.currentMonthlyCost, 0) * 100) / 100;
  const batchSavingsMonthly = Math.round(findings.reduce((sum, item) => sum + item.batchSavingsMonthly, 0) * 100) / 100;
  const monthlyCostAfterBatch = Math.round((currentMonthlyCost - batchSavingsMonthly) * 100) / 100;
  return { findings, currentMonthlyCost, currentAnnualCost: Math.round(currentMonthlyCost * 12 * 100) / 100, batchSavingsMonthly, monthlyCostAfterBatch, annualCostAfterBatch: Math.round(monthlyCostAfterBatch * 12 * 100) / 100 };
}
