import type { Metadata } from "next";
import Projects from "@/app/projects";
import Commissions from "@/app/commissions";
import Contact from "@/app/contact";

export const metadata: Metadata = {
  title: "Work | Jemuel Cadayona",
  description:
    "Selected software projects, development services, and contact details for Jemuel Cadayona.",
};

export default function WorkPage() {
  return (
    <>
      <Projects />
      <Commissions />
      <Contact />
    </>
  );
}
