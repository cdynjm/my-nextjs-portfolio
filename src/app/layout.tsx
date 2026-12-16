import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Layout, FixedPlugin } from "@/components";

export const metadata: Metadata = {
  title: "Jemuel Cadayona | Software Developer",
  description:
    "I’m Jemuel Cadayona, a software developer building thoughtful web experiences and practical systems for people and teams.",
  openGraph: {
    title: "Jemuel Cadayona | Software Developer",
    description:
      "Selected projects, experience, skills, and open-source work by Jemuel Cadayona.",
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
