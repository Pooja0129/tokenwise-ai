import { ImageResponse } from "next/og";

export const alt = "Tokenwise AI: audit subscriptions and find potential savings";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "76px",
          background: "linear-gradient(135deg, #f7faf8 0%, #e7f7ef 100%)",
          color: "#0f172a",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 34, fontWeight: 700, color: "#047857" }}>
          tokenwiseAI
        </div>
        <div style={{ marginTop: 34, fontSize: 66, lineHeight: 1.08, fontWeight: 700, maxWidth: 940 }}>
          Audit your AI software spend.
        </div>
        <div style={{ display: "flex", marginTop: 28, fontSize: 28, color: "#475569" }}>
          Check seats. Compare plans. Find possible savings.
        </div>
        <div style={{ display: "flex", marginTop: 48, gap: 18 }}>
          {["Plan fit", "Seat review", "Official pricing"].map((label) => (
            <div key={label} style={{ display: "flex", padding: "14px 20px", borderRadius: 16, background: "#ffffff", border: "1px solid #d1fae5", fontSize: 20, color: "#065f46" }}>
              {label}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size },
  );
}
