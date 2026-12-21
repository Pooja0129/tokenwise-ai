import test from "node:test";
import assert from "node:assert/strict";
import { parseWorkloadIntakeOutput } from "../src/lib/workload-intake-schema.ts";

const validLine = {
  modelId: "gpt-6.2-sol",
  taskType: "chat",
  qualityNeed: "good-enough",
  requestsPerMonth: 10000,
  inputTokensPerRequest: 1000,
  outputTokensPerRequest: 250,
  repeatedPrefixPercent: 20,
  cacheHitPercent: 0,
  cacheRefreshesPerMonth: 0,
  batchEligiblePercent: 0,
  routingEligiblePercent: 0,
};
const validOutput = { lines: [validLine], inferredFields: ["Request volume"], notes: [] };

test("accepts and normalizes a valid model result for review", () => {
  const parsed = parseWorkloadIntakeOutput(validOutput);
  assert.equal(parsed?.lines[0].modelId, "gpt-6.2-sol");
  assert.equal(parsed?.lines[0].id, "intake-1");
  assert.deepEqual(parsed?.inferredFields, ["Request volume"]);
});

test("accepts multiple valid task lines", () => {
  const parsed = parseWorkloadIntakeOutput({ ...validOutput, lines: [validLine, { ...validLine, taskType: "summarization" }] });
  assert.equal(parsed?.lines.length, 2);
  assert.equal(parsed?.lines[1].id, "intake-2");
});

test("rejects an unknown model rather than trusting model-generated IDs", () => {
  assert.equal(parseWorkloadIntakeOutput({ ...validOutput, lines: [{ ...validLine, modelId: "made-up-model" }] }), null);
});

test("rejects invalid task or quality labels", () => {
  assert.equal(parseWorkloadIntakeOutput({ ...validOutput, lines: [{ ...validLine, taskType: "buy this model" }] }), null);
  assert.equal(parseWorkloadIntakeOutput({ ...validOutput, lines: [{ ...validLine, qualityNeed: "guaranteed" }] }), null);
});

test("rejects out-of-range, fractional, and over-limit AI values", () => {
  assert.equal(parseWorkloadIntakeOutput({ ...validOutput, lines: [{ ...validLine, requestsPerMonth: 0 }] }), null);
  assert.equal(parseWorkloadIntakeOutput({ ...validOutput, lines: [{ ...validLine, inputTokensPerRequest: 1.5 }] }), null);
  assert.equal(parseWorkloadIntakeOutput({ ...validOutput, lines: Array(13).fill(validLine) }), null);
});

test("rejects malformed metadata and non-object responses", () => {
  assert.equal(parseWorkloadIntakeOutput(null), null);
  assert.equal(parseWorkloadIntakeOutput({ ...validOutput, notes: [42] }), null);
});
