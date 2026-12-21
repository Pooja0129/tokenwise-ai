import { parseWorkloadIntakeOutput } from "./workload-intake-schema.ts";
import type { WorkloadLine } from "./llm-cost-engine.ts";

export type SharedWorkload = { id: string; lines: WorkloadLine[] };

export function createShareToken(lines: WorkloadLine[]): string {
  const data = new TextEncoder().encode(JSON.stringify({ id: crypto.randomUUID(), lines }));
  let binary = "";
  for (const byte of data) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function parseShareToken(token: string): SharedWorkload | null {
  if (!/^[a-zA-Z0-9_-]{20,12000}$/.test(token)) return null;
  try {
    const padded = token.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(token.length / 4) * 4, "=");
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const value: unknown = JSON.parse(new TextDecoder().decode(bytes));
    if (!value || typeof value !== "object") return null;
    const item = value as Record<string, unknown>;
    if (typeof item.id !== "string" || !/^[0-9a-f-]{36}$/i.test(item.id)) return null;
    const parsed = parseWorkloadIntakeOutput({ lines: item.lines, inferredFields: [], notes: [] });
    return parsed ? { id: item.id, lines: parsed.lines } : null;
  } catch { return null; }
}
