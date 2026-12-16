import type { Metadata } from "next";
import Hero from "@/app/hero";
import Skills from "@/app/skills";

export const metadata: Metadata = {
  title: "About | Jemuel Cadayona",
  description:
    "Meet Jemuel Cadayona and explore the technology stack behind his work.",
};

export default function AboutPage() {
  return (
    <>
      <Hero />
      <Skills />
    </>
  );
}
