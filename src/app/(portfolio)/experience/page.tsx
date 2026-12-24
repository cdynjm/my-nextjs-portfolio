import type { Metadata } from "next";
import Experience from "@/app/experience";
import Certificates from "@/app/certificates";
import Resume from "@/app/resume";

export const metadata: Metadata = {
  title: "Experience | Jemuel Cadayona",
  description:
    "Professional experience, certifications, and education of Systems, Infrastructure & AI Consultant Jemuel Cadayona.",
};

export default function ExperiencePage() {
  return (
    <>
      <Experience />
      <Certificates />
      <Resume />
    </>
  );
}
