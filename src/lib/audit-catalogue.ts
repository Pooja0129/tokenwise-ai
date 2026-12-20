export type ToolCategory = "coding" | "assistant" | "research";
export type ToolPlan = {
  id: string;
  name: string;
  monthlyPrice: number;
  annualMonthlyPrice?: number;
  minimumSeats?: number;
  teamControls: boolean;
  heavyUsage: boolean;
};
export type AuditTool = {
  id: string;
  name: string;
  category: ToolCategory;
  source: string;
  verifiedAt: string;
  billingNote: string;
  plans: ToolPlan[];
};

export const AUDIT_PRICING_VERIFIED_AT = "2026-12-20";

export const AUDIT_TOOLS: AuditTool[] = [
  {
    id: "cursor", name: "Cursor", category: "coding",
    source: "https://prod.cursor.com/help/account-and-billing/pricing",
    verifiedAt: AUDIT_PRICING_VERIFIED_AT,
    billingNote: "USD list prices. Cursor Teams bills active paid seats; usage beyond included pools can add variable charges.",
    plans: [
      { id: "hobby", name: "Hobby", monthlyPrice: 0, teamControls: false, heavyUsage: false },
      { id: "pro", name: "Pro", monthlyPrice: 20, teamControls: false, heavyUsage: false },
      { id: "teams-standard", name: "Teams Standard", monthlyPrice: 40, teamControls: true, heavyUsage: false },
      { id: "teams-premium", name: "Teams Premium", monthlyPrice: 120, teamControls: true, heavyUsage: true },
    ],
  },
  {
    id: "claude", name: "Claude", category: "assistant",
    source: "https://claude.com/pricing",
    verifiedAt: AUDIT_PRICING_VERIFIED_AT,
    billingNote: "US list prices in USD, excluding tax. Usage limits depend on the plan and can change.",
    plans: [
      { id: "free", name: "Free", monthlyPrice: 0, teamControls: false, heavyUsage: false },
      { id: "pro", name: "Pro", monthlyPrice: 20, teamControls: false, heavyUsage: false },
      { id: "team-standard", name: "Team Standard", monthlyPrice: 25, annualMonthlyPrice: 20, minimumSeats: 2, teamControls: true, heavyUsage: false },
      { id: "team-premium", name: "Team Premium", monthlyPrice: 125, annualMonthlyPrice: 100, minimumSeats: 2, teamControls: true, heavyUsage: true },
    ],
  },
  {
    id: "chatgpt", name: "ChatGPT", category: "assistant",
    source: "https://openai.com/business/pricing/",
    verifiedAt: AUDIT_PRICING_VERIFIED_AT,
    billingNote: "Business supports 2–200 seats. Prices shown in USD; personal plans do not provide a shared managed workspace.",
    plans: [
      { id: "free", name: "Free", monthlyPrice: 0, teamControls: false, heavyUsage: false },
      { id: "plus", name: "Plus", monthlyPrice: 20, teamControls: false, heavyUsage: false },
      { id: "pro", name: "Pro", monthlyPrice: 200, teamControls: false, heavyUsage: true },
      { id: "business-standard", name: "Business Standard seat", monthlyPrice: 25, annualMonthlyPrice: 20, minimumSeats: 2, teamControls: true, heavyUsage: false },
      { id: "business-premium", name: "Business Premium seat", monthlyPrice: 125, annualMonthlyPrice: 100, minimumSeats: 2, teamControls: true, heavyUsage: true },
    ],
  },
  {
    id: "copilot", name: "GitHub Copilot", category: "coding",
    source: "https://docs.github.com/en/copilot/get-started/plans",
    verifiedAt: AUDIT_PRICING_VERIFIED_AT,
    billingNote: "Business and Enterprise are per granted seat; usage above included AI credits can be billed separately.",
    plans: [
      { id: "free", name: "Free", monthlyPrice: 0, teamControls: false, heavyUsage: false },
      { id: "pro", name: "Pro", monthlyPrice: 10, teamControls: false, heavyUsage: false },
      { id: "pro-plus", name: "Pro+", monthlyPrice: 39, teamControls: false, heavyUsage: true },
      { id: "business", name: "Business", monthlyPrice: 19, teamControls: true, heavyUsage: false },
      { id: "enterprise", name: "Enterprise", monthlyPrice: 39, teamControls: true, heavyUsage: true },
    ],
  },
  {
    id: "windsurf", name: "Windsurf", category: "coding",
    source: "https://windsurf.com/account/upgrade-prompt",
    verifiedAt: AUDIT_PRICING_VERIFIED_AT,
    billingNote: "Pro price is the current self-serve USD monthly list price. Enterprise terms vary by contract.",
    plans: [
      { id: "free", name: "Free", monthlyPrice: 0, teamControls: false, heavyUsage: false },
      { id: "pro", name: "Pro", monthlyPrice: 20, teamControls: false, heavyUsage: false },
    ],
  },
  {
    id: "perplexity", name: "Perplexity", category: "research",
    source: "https://www.perplexity.ai/pro",
    verifiedAt: AUDIT_PRICING_VERIFIED_AT,
    billingNote: "Pro is an individual plan. Enterprise plans have per-seat pricing and organization controls.",
    plans: [
      { id: "standard", name: "Standard", monthlyPrice: 0, teamControls: false, heavyUsage: false },
      { id: "pro", name: "Pro", monthlyPrice: 20, teamControls: false, heavyUsage: false },
      { id: "enterprise-pro", name: "Enterprise Pro", monthlyPrice: 40, teamControls: true, heavyUsage: false },
    ],
  },
];

export function getAuditTool(id: string): AuditTool | undefined {
  return AUDIT_TOOLS.find((tool) => tool.id === id);
}

export function getToolPlan(toolId: string, planId: string): ToolPlan | undefined {
  return getAuditTool(toolId)?.plans.find((plan) => plan.id === planId);
}
