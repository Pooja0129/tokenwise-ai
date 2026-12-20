import test from "node:test";
import assert from "node:assert/strict";
import { auditOne, auditWorkloads } from "../src/lib/audit-engine.ts";
import type { AuditInput } from "../src/lib/audit-engine.ts";

const claudeTeam: AuditInput = {
  id: "claude-1",
  toolId: "claude",
  planId: "team-standard",
  billedSeats: 4,
  activeSeats: 2,
  actualMonthlyPerSeat: 25,
  needsTeamControls: false,
  needsHeavyUsage: false,
  acceptsAlternative: false,
  acceptsFreeTier: false,
};

test("finds same-vendor lower plan and removes avoidable seat spend", () => {
  const result = auditOne(claudeTeam);
  assert.equal(result.currentMonthly, 100);
  assert.equal(result.recommendedMonthly, 40);
  assert.equal(result.monthlySavings, 60);
  assert.equal(result.action, "Compare Pro");
});

test("keeps the team plan when organization controls are required", () => {
  const result = auditOne({ ...claudeTeam, needsTeamControls: true });
  assert.equal(result.recommendedMonthly, 50);
  assert.equal(result.monthlySavings, 50);
  assert.equal(result.action, "Review unused seats");
});

test("does not count an alternative as the selected action without opt-in", () => {
  const current: AuditInput = {
    ...claudeTeam,
    toolId: "cursor",
    planId: "teams-standard",
    billedSeats: 3,
    activeSeats: 3,
    actualMonthlyPerSeat: 40,
    needsTeamControls: true,
  };
  assert.equal(auditOne(current).action, "Keep current plan");
});

test("only uses a cross-tool option after the user enables alternatives", () => {
  const current: AuditInput = {
    ...claudeTeam,
    toolId: "cursor",
    planId: "teams-standard",
    billedSeats: 3,
    activeSeats: 3,
    actualMonthlyPerSeat: 40,
    needsTeamControls: true,
    acceptsAlternative: true,
  };
  const result = auditOne(current);
  assert.match(result.action, /Evaluate/);
  assert.ok(result.monthlySavings > 0);
  assert.match(result.reason, /workflow/);
});

test("flags full cancellation for a subscription with no active users", () => {
  const result = auditOne({ ...claudeTeam, activeSeats: 0 });
  assert.equal(result.recommendedMonthly, 0);
  assert.equal(result.action, "Review cancellation");
  assert.match(result.reason, /data, access, or contract/);
});

test("rejects active seats above billed seats", () => {
  assert.throws(() => auditOne({ ...claudeTeam, activeSeats: 5 }), /Active seats/);
});

test("aggregates monthly and annual totals over multiple tools", () => {
  const report = auditWorkloads([claudeTeam, { ...claudeTeam, id: "claude-2" }], "audit-1");
  assert.equal(report.currentMonthly, 200);
  assert.equal(report.monthlySavings, 120);
  assert.equal(report.annualSavings, 1440);
  assert.equal(report.auditId, "audit-1");
});
