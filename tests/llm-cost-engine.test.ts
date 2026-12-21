import test from "node:test";
import assert from "node:assert/strict";
import { estimateBatchSavings, estimateCacheSavings, estimateMonthlyCost, estimateWorkload, minimumTierFor, type WorkloadLine } from "../src/lib/llm-cost-engine.ts";
import { createShareToken, parseShareToken } from "../src/lib/share-codec.ts";

const makeLine = (patch: Partial<WorkloadLine> = {}): WorkloadLine => ({
  id: "test-line",
  modelId: "gpt-6.2-sol",
  requestsPerMonth: 1000,
  inputTokensPerRequest: 1000,
  outputTokensPerRequest: 250,
  taskType: "chat",
  qualityNeed: "good-enough",
  repeatedPrefixPercent: 50,
  cacheHitPercent: 80,
  cacheRefreshesPerMonth: 0,
  batchEligiblePercent: 20,
  routingEligiblePercent: 0,
  ...patch,
});

test("estimates current monthly and annual token spend from published rates", () => {
  const report = estimateWorkload([makeLine()]);
  assert.equal(report.currentMonthlyCost, 4.5);
  assert.equal(report.currentAnnualCost, 54);
});

test("quality requirement limits candidates to the task's minimum tier", () => {
  const report = estimateWorkload([makeLine({ taskType: "code", qualityNeed: "frontier" })]);
  assert.equal(minimumTierFor("code", "frontier"), "frontier");
  assert.ok(report.findings[0].lowerCostCandidates.length > 0);
  assert.ok(report.findings[0].lowerCostCandidates.every(({ model }) => model.tier === "frontier"));
  assert.ok(report.findings[0].recommendedModel?.tier === "frontier");
});

test("simple classification can use the small tier for good-enough quality", () => {
  const report = estimateWorkload([makeLine({ taskType: "classification", qualityNeed: "good-enough" })]);
  assert.equal(minimumTierFor("classification", "good-enough"), "small");
  assert.ok(report.findings[0].lowerCostCandidates.some(({ model }) => model.tier === "small"));
});

test("calculates batch savings only on the eligible request share", () => {
  const line = makeLine({ batchEligiblePercent: 20, repeatedPrefixPercent: 0, cacheHitPercent: 0 });
  assert.equal(estimateMonthlyCost(line), 4.5);
  assert.equal(estimateBatchSavings(line), 0.45);
});

test("cache calculation excludes batch requests and includes cache reads", () => {
  const line = makeLine({ batchEligiblePercent: 20, inputTokensPerRequest: 3000, cacheRefreshesPerMonth: 30 });
  const savings = estimateCacheSavings(line);
  assert.ok(savings > 0);
  assert.ok(savings < 2);
});

test("routing savings apply only to the stated easy-request share", () => {
  const report = estimateWorkload([makeLine({ routingEligiblePercent: 0 })]);
  const routed = estimateWorkload([makeLine({ routingEligiblePercent: 20 })]);
  assert.equal(report.findings[0].routingSavingsMonthly, 0);
  assert.ok(routed.findings[0].routingSavingsMonthly > 0);
  assert.ok(routed.findings[0].routingSavingsMonthly < routed.findings[0].downgradeSavingsMonthly + 0.1);
});

test("applies the illustrative 20% committed-capacity discount after other levers", () => {
  const finding = estimateWorkload([makeLine()]).findings[0];
  assert.equal(finding.committedCapacitySavingsMonthly, Math.round(finding.monthlyCostAfterBatchAndCache * 0.2 * 100) / 100);
});

test("sequential lever savings reconcile without double-counting", () => {
  const report = estimateWorkload([makeLine({ routingEligiblePercent: 20 })]);
  const finding = report.findings[0];
  const reconciled = finding.downgradeSavingsMonthly + finding.routingSavingsMonthly + finding.batchSavingsMonthly + finding.cacheSavingsMonthly + finding.committedCapacitySavingsMonthly;
  assert.ok(Math.abs(reconciled - (finding.currentMonthlyCost - finding.monthlyCostAfterAll)) <= 0.02);
  assert.equal(report.annualSavings, report.monthlySavings * 12);
});

test("rejects invalid routing shares", () => {
  assert.throws(() => estimateMonthlyCost(makeLine({ routingEligiblePercent: 101 })), /Percentages must be from 0 to 100/);
});

test("aggregates separate workload lines", () => {
  const report = estimateWorkload([makeLine(), makeLine({ id: "second", modelId: "mistral-5-flash", requestsPerMonth: 2000 })]);
  assert.equal(report.findings.length, 2);
  assert.equal(report.currentMonthlyCost, 5.22);
});

test("share tokens preserve only validated workload data and reject tampering", () => {
  const token = createShareToken([makeLine()]);
  const shared = parseShareToken(token);
  assert.equal(shared?.lines[0].modelId, "gpt-6.2-sol");
  assert.equal(shared?.lines[0].requestsPerMonth, 1000);
  assert.equal(parseShareToken(`${token}!`), null);
});
