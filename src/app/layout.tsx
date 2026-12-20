import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: "Tokenwise AI | Audit your AI subscriptions",
  description: "Review AI software subscriptions, seats, plan fit, and potential savings.",
  openGraph: {
    title: "Tokenwise AI | Audit your AI subscriptions",
    description: "Review AI software subscriptions, seats, plan fit, and potential savings.",
    type: "website",
    images: ["/opengraph-image"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Tokenwise AI | Audit your AI subscriptions",
    description: "Review AI software subscriptions, seats, plan fit, and potential savings.",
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
