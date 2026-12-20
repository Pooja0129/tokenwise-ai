import { AUDIT_TOOLS, getAuditTool, getToolPlan, type AuditTool, type ToolPlan } from "./audit-catalogue.ts";

export type AuditInput = {
  id: string;
  toolId: string;
  planId: string;
  billedSeats: number;
  activeSeats: number;
  actualMonthlyPerSeat: number;
  renewalDate?: string;
  needsTeamControls: boolean;
  needsHeavyUsage: boolean;
  acceptsAlternative: boolean;
  acceptsFreeTier: boolean;
};

export type AuditFinding = {
  input: AuditInput;
  tool: AuditTool;
  plan: ToolPlan;
  currentMonthly: number;
  recommendedMonthly: number;
  monthlySavings: number;
  action: string;
  reason: string;
  source: string;
  alternatives: Array<{ tool: AuditTool; plan: ToolPlan; monthlyCost: number; possibleSavings: number; reason: string }>;
};

export type AuditReport = {
  findings: AuditFinding[];
  currentMonthly: number;
  recommendedMonthly: number;
  monthlySavings: number;
  annualSavings: number;
  auditId: string;
};

export function validateAuditInput(input: AuditInput): void {
  const tool = getAuditTool(input.toolId);
  const plan = getToolPlan(input.toolId, input.planId);
  if (!tool || !plan) throw new Error("Choose a supported tool and plan.");
  const values = [input.billedSeats, input.activeSeats, input.actualMonthlyPerSeat];
  if (!values.every(Number.isFinite)) throw new Error("Seat counts and monthly price must be valid numbers.");
  if (!Number.isInteger(input.billedSeats) || input.billedSeats < 1 || input.billedSeats > 10000) throw new Error("Billed seats must be a whole number from 1 to 10,000.");
  if (!Number.isInteger(input.activeSeats) || input.activeSeats < 0 || input.activeSeats > input.billedSeats) throw new Error("Active seats must be between 0 and billed seats.");
  if (input.actualMonthlyPerSeat < 0 || input.actualMonthlyPerSeat > 1_000_000) throw new Error("Monthly price per seat must be between $0 and $1,000,000.");
  if ([input.needsTeamControls, input.needsHeavyUsage, input.acceptsAlternative, input.acceptsFreeTier].some((value) => typeof value !== "boolean")) throw new Error("Feature requirements must be selected.");
}

function planFits(plan: ToolPlan, needsTeamControls: boolean, needsHeavyUsage: boolean, activeSeats: number, acceptsFreeTier: boolean): boolean {
  return (!needsTeamControls || plan.teamControls)
    && (!needsHeavyUsage || plan.heavyUsage)
    && (plan.monthlyPrice > 0 || acceptsFreeTier)
    && activeSeats >= (plan.minimumSeats ?? 1);
}

export function auditOne(input: AuditInput): AuditFinding {
  validateAuditInput(input);
  const tool = getAuditTool(input.toolId)!;
  const plan = getToolPlan(input.toolId, input.planId)!;
  const currentMonthly = input.actualMonthlyPerSeat * input.billedSeats;
  const minimumBillableSeats = input.activeSeats === 0 ? 0 : Math.max(input.activeSeats, plan.minimumSeats ?? 1);
  let recommendedMonthly = input.actualMonthlyPerSeat * minimumBillableSeats;
  let action = input.activeSeats === 0 ? "Review cancellation" : input.billedSeats > minimumBillableSeats ? "Review unused seats" : "Keep current plan";
  let reason = input.activeSeats === 0
    ? "No active users were entered. Confirm whether the subscription can be canceled without losing required data, access, or contract benefits."
    : input.billedSeats > minimumBillableSeats
    ? `${input.billedSeats - minimumBillableSeats} billed seat(s) appear unused; confirm cancellation terms and access needs before removing them.`
    : "The current plan is not clearly oversized based on the details provided.";

  const lowerPlans = input.activeSeats === 0 ? [] : tool.plans
    .filter((candidate) => candidate.monthlyPrice < input.actualMonthlyPerSeat && planFits(candidate, input.needsTeamControls, input.needsHeavyUsage, input.activeSeats, input.acceptsFreeTier))
    .map((candidate) => ({ candidate, monthly: candidate.monthlyPrice * Math.max(input.activeSeats, candidate.minimumSeats ?? 1) }))
    .filter((candidate) => candidate.monthly < recommendedMonthly)
    .sort((a, b) => a.monthly - b.monthly);

  if (lowerPlans.length > 0) {
    const lower = lowerPlans[0];
    recommendedMonthly = lower.monthly;
    action = `Compare ${lower.candidate.name}`;
    reason = `This lower-priced ${tool.name} plan matches the team-control and usage requirements you selected; confirm its limits fit your actual workflow.`;
  }

  const alternatives = AUDIT_TOOLS
    .filter((candidateTool) => candidateTool.category === tool.category && candidateTool.id !== tool.id)
    .flatMap((candidateTool) => candidateTool.plans
      .filter((candidatePlan) => planFits(candidatePlan, input.needsTeamControls, input.needsHeavyUsage, input.activeSeats, input.acceptsFreeTier))
      .map((candidatePlan) => ({
        tool: candidateTool,
        plan: candidatePlan,
        monthlyCost: candidatePlan.monthlyPrice * Math.max(input.activeSeats, candidatePlan.minimumSeats ?? 1),
        possibleSavings: Math.max(0, currentMonthly - candidatePlan.monthlyPrice * Math.max(input.activeSeats, candidatePlan.minimumSeats ?? 1)),
        reason: "Alternative in the same broad tool category; compare workflow fit, usage limits, privacy, and migration cost before switching.",
      })))
    .filter((candidate) => candidate.possibleSavings > 0)
    .sort((a, b) => a.monthlyCost - b.monthlyCost)
    .slice(0, 3);

  if (input.acceptsAlternative && alternatives[0] && alternatives[0].monthlyCost < recommendedMonthly) {
    recommendedMonthly = alternatives[0].monthlyCost;
    action = `Evaluate ${alternatives[0].tool.name} ${alternatives[0].plan.name}`;
    reason = alternatives[0].reason;
  }

  return {
    input,
    tool,
    plan,
    currentMonthly,
    recommendedMonthly,
    monthlySavings: Math.max(0, currentMonthly - recommendedMonthly),
    action,
    reason,
    source: tool.source,
    alternatives,
  };
}

export function auditWorkloads(inputs: AuditInput[], auditId = "preview"): AuditReport {
  if (!Array.isArray(inputs) || inputs.length < 1 || inputs.length > 12) throw new Error("Add between 1 and 12 tools to audit.");
  const findings = inputs.map(auditOne);
  const currentMonthly = findings.reduce((sum, finding) => sum + finding.currentMonthly, 0);
  const recommendedMonthly = findings.reduce((sum, finding) => sum + finding.recommendedMonthly, 0);
  const monthlySavings = Math.max(0, currentMonthly - recommendedMonthly);
  return { findings, currentMonthly, recommendedMonthly, monthlySavings, annualSavings: monthlySavings * 12, auditId };
}
