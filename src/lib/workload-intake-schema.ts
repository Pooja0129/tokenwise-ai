import { getModel } from "./llm-catalogue.ts";
import { validateWorkloadLine, type QualityNeed, type TaskType, type WorkloadLine } from "./llm-cost-engine.ts";

export type WorkloadIntakeDraft = {
  lines: WorkloadLine[];
  inferredFields: string[];
  notes: string[];
};

const tasks = new Set<TaskType>(["chat", "classification", "summarization", "code", "rag", "agentic"]);
const qualityNeeds = new Set<QualityNeed>(["frontier", "good-enough", "cheapest"]);

export function parseWorkloadIntakeOutput(value: unknown): WorkloadIntakeDraft | null {
  if (!value || typeof value !== "object") return null;
  const draft = value as Record<string, unknown>;
  if (!Array.isArray(draft.lines) || draft.lines.length < 1 || draft.lines.length > 12) return null;
  if (!Array.isArray(draft.inferredFields) || !draft.inferredFields.every((item) => typeof item === "string" && item.length <= 120)) return null;
  if (!Array.isArray(draft.notes) || !draft.notes.every((item) => typeof item === "string" && item.length <= 300)) return null;

  const lines: WorkloadLine[] = [];
  for (const [index, value] of draft.lines.entries()) {
    if (!value || typeof value !== "object") return null;
    const item = value as Record<string, unknown>;
    if (typeof item.modelId !== "string" || !getModel(item.modelId)) return null;
    if (typeof item.taskType !== "string" || !tasks.has(item.taskType as TaskType)) return null;
    if (typeof item.qualityNeed !== "string" || !qualityNeeds.has(item.qualityNeed as QualityNeed)) return null;
    const numericKeys = ["requestsPerMonth", "inputTokensPerRequest", "outputTokensPerRequest", "repeatedPrefixPercent", "cacheHitPercent", "cacheRefreshesPerMonth", "batchEligiblePercent", "routingEligiblePercent"] as const;
    if (!numericKeys.every((key) => typeof item[key] === "number" && Number.isFinite(item[key]))) return null;
    const line: WorkloadLine = {
      id: `intake-${index + 1}`,
      modelId: item.modelId,
      taskType: item.taskType as TaskType,
      qualityNeed: item.qualityNeed as QualityNeed,
      requestsPerMonth: item.requestsPerMonth as number,
      inputTokensPerRequest: item.inputTokensPerRequest as number,
      outputTokensPerRequest: item.outputTokensPerRequest as number,
      repeatedPrefixPercent: item.repeatedPrefixPercent as number,
      cacheHitPercent: item.cacheHitPercent as number,
      cacheRefreshesPerMonth: item.cacheRefreshesPerMonth as number,
      batchEligiblePercent: item.batchEligiblePercent as number,
      routingEligiblePercent: item.routingEligiblePercent as number,
    };
    try { validateWorkloadLine(line); } catch { return null; }
    lines.push(line);
  }
  return { lines, inferredFields: [...new Set(draft.inferredFields as string[])], notes: draft.notes as string[] };
}
