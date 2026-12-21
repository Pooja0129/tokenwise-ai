import test from "node:test";
import assert from "node:assert/strict";
import { parseWorkloadLead } from "../src/lib/lead-schema.ts";

const validLine = {
  id: "line-1",
  modelId: "gpt-6.2-sol",
  requestsPerMonth: 10000,
  inputTokensPerRequest: 1000,
  outputTokensPerRequest: 250,
  taskType: "chat",
  qualityNeed: "good-enough",
  repeatedPrefixPercent: 0,
  cacheHitPercent: 0,
  cacheRefreshesPerMonth: 0,
  batchEligiblePercent: 0,
  routingEligiblePercent: 0,
};
const validLead = { email: "  User@Example.com ", lines: [validLine], storageConsent: true, marketingConsent: false };

test("normalizes email and accepts a valid consented estimate request", () => {
  const lead = parseWorkloadLead(validLead);
  assert.equal(lead?.email, "user@example.com");
  assert.equal(lead?.marketingConsent, false);
  assert.equal(lead?.lines[0].modelId, "gpt-6.2-sol");
});

test("rejects missing consent, invalid email, and unsupported team size", () => {
  assert.equal(parseWorkloadLead({ ...validLead, storageConsent: false }), null);
  assert.equal(parseWorkloadLead({ ...validLead, email: "not-an-email" }), null);
  assert.equal(parseWorkloadLead({ ...validLead, teamSize: "all" }), null);
});

test("rejects excessive or invalid report data", () => {
  assert.equal(parseWorkloadLead({ ...validLead, lines: Array(13).fill(validLine) }), null);
  assert.equal(parseWorkloadLead({ ...validLead, lines: [{ ...validLine, requestsPerMonth: -1 }] }), null);
});
