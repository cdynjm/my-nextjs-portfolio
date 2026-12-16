import type { Metadata } from "next";
import GitHub from "@/app/github";

export const metadata: Metadata = {
  title: "GitHub | Jemuel Cadayona",
  description:
    "GitHub profile, recent repositories, and contribution activity for Jemuel Cadayona.",
};

export default function GitHubPage() {
  return <GitHub />;
}
