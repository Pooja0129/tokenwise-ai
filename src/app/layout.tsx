import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: "Tokenwise | Estimate your LLM API costs",
  description: "Estimate monthly LLM API spend from workload volume and public token prices.",
  openGraph: {
    title: "Tokenwise | Estimate your LLM API costs",
    description: "Estimate monthly LLM API spend from workload volume and public token prices.",
    type: "website",
    images: ["/opengraph-image"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Tokenwise | Estimate your LLM API costs",
    description: "Estimate monthly LLM API spend from workload volume and public token prices.",
    images: ["/opengraph-image"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
