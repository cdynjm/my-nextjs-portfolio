import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Layout, FixedPlugin } from "@/components";

export const metadata: Metadata = {
  title: "Jemuel Cadayona | Systems, Infrastructure & AI Consultant",
  description:
    "Jemuel Cadayona is a Systems, Infrastructure & AI Consultant building practical platforms, connected AI workflows, and reliable production systems.",
  openGraph: {
    title: "Jemuel Cadayona | Systems, Infrastructure & AI Consultant",
    description:
      "Selected systems, AI-enabled projects, infrastructure work, and professional experience by Jemuel Cadayona.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f5f4ef",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.png" type="image/png" />
      </head>
      <body>
        <Layout>
          {children}
          <FixedPlugin />
        </Layout>
      </body>
    </html>
  );
}
