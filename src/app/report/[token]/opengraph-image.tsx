import { ImageResponse } from "next/og";
import { estimateWorkload } from "@/lib/llm-cost-engine";
import { parseShareToken } from "@/lib/share-codec";

export const alt = "Tokenwise shared LLM workload estimate";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const shared = parseShareToken(token);
  const report = shared ? estimateWorkload(shared.lines) : null;
  const money = (value: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
  return new ImageResponse(<div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: "72px", background: "linear-gradient(135deg, #f7faf8 0%, #e7f7ef 100%)", color: "#0f172a", fontFamily: "Arial, sans-serif" }}>
    <div style={{ display: "flex", fontSize: 30, fontWeight: 700, color: "#047857" }}>Tokenwise</div>
    <div style={{ display: "flex", marginTop: 28, fontSize: 58, lineHeight: 1.1, fontWeight: 700 }}>Shared LLM cost estimate</div>
    <div style={{ display: "flex", gap: 24, marginTop: 44 }}>
      <div style={{ display: "flex", flexDirection: "column", padding: "22px 28px", borderRadius: 20, background: "#ffffff", border: "1px solid #d1fae5", fontSize: 20, color: "#475569" }}><span>Current spend / month</span><strong style={{ marginTop: 12, fontSize: 42, color: "#0f172a" }}>{report ? money(report.currentMonthlyCost) : "Estimate"}</strong></div>
      <div style={{ display: "flex", flexDirection: "column", padding: "22px 28px", borderRadius: 20, background: "#ecfdf5", border: "1px solid #a7f3d0", fontSize: 20, color: "#065f46" }}><span>Possible savings / month</span><strong style={{ marginTop: 12, fontSize: 42, color: "#065f46" }}>{report ? money(report.monthlySavings) : ""}</strong></div>
    </div>
    <div style={{ display: "flex", marginTop: 34, fontSize: 20, color: "#475569" }}>Illustrative estimate from user-provided assumptions · Verify before switching</div>
  </div>, size);
}
