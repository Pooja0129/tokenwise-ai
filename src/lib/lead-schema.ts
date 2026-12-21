import { parseWorkloadIntakeOutput } from "./workload-intake-schema.ts";
import type { WorkloadLine } from "./llm-cost-engine.ts";

export type WorkloadLead = {
  email: string;
  company: string | null;
  role: string | null;
  teamSize: string | null;
  lines: WorkloadLine[];
  storageConsent: true;
  marketingConsent: boolean;
  website: string;
};

const teamSizes = new Set(["", "1-5", "6-20", "21-50", "51-200", "201+"]);

export function parseWorkloadLead(value: unknown): WorkloadLead | null {
  if (!value || typeof value !== "object") return null;
  const item = value as Record<string, unknown>;
  if (typeof item.email !== "string" || item.email.length > 254) return null;
  const email = item.email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  if (item.storageConsent !== true || typeof item.marketingConsent !== "boolean") return null;
  if (item.company !== undefined && (typeof item.company !== "string" || item.company.trim().length > 120)) return null;
  if (item.role !== undefined && (typeof item.role !== "string" || item.role.trim().length > 80)) return null;
  if (item.teamSize !== undefined && (typeof item.teamSize !== "string" || !teamSizes.has(item.teamSize))) return null;
  if (item.website !== undefined && (typeof item.website !== "string" || item.website.length > 300)) return null;

  const parsed = parseWorkloadIntakeOutput({ lines: item.lines, inferredFields: [], notes: [] });
  if (!parsed) return null;
  return {
    email,
    company: typeof item.company === "string" && item.company.trim() ? item.company.trim() : null,
    role: typeof item.role === "string" && item.role.trim() ? item.role.trim() : null,
    teamSize: typeof item.teamSize === "string" && item.teamSize ? item.teamSize : null,
    lines: parsed.lines,
    storageConsent: true,
    marketingConsent: item.marketingConsent,
    website: typeof item.website === "string" ? item.website : "",
  };
}
