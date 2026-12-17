"use client";

import {
  RectangleGroupIcon,
  ServerIcon,
  WrenchIcon,
  CircleStackIcon,
  CloudIcon,
} from "@heroicons/react/24/outline";
import { SkillCard } from "@/components";
import Image from "next/image";
import { motion } from "framer-motion";
import { SparklesIcon } from "@heroicons/react/24/solid";

const SKILLS = [
  {
    icon: RectangleGroupIcon,
    title: "Frontend Development",
    children:
      "I build responsive interfaces with Next.js 15 App Router, React 19, TypeScript 5, Tailwind CSS 4, Inertia.js, Vue, Shadcn UI, Lucide, and Phaser 3 for interactive scenes.",
  },
  {
    icon: ServerIcon,
    title: "Backend Development",
    children:
      "I build application backends with Laravel 13, Livewire, PHP, and Node.js workers, connecting web apps to APIs and background integrations.",
  },
  {
    icon: WrenchIcon,
    title: "Tools and Workflow",
    children:
      "I use Git, GitHub Actions, Docker, Prisma, GraphQL, tRPC, and PowerShell for source control, integrations, background work, and packaging.",
  },
  {
    icon: CircleStackIcon,
    title: "Database & Authentication",
    children:
      "I work with MySQL 8 and Prisma ORM 6, and build authentication flows with Auth.js v5 and NextAuth.js.",
  },
  {
    icon: SparklesIcon,
    title: "AI-Assisted Development",
    children:
      "I use Codex, Antigravity, T3 Code, and Gemini for coding support and to explore ideas and solutions. I also build AI agent experiences and connected workflows.",
  },
  {
    icon: CloudIcon,
    title: "CI/CD & Deployment",
    children:
      "I automate delivery with GitHub Actions, package Node.js services with Docker, and build Windows tools with C# Windows Forms, PowerShell, and .NET Framework. I also work with Oracle Cloud Infrastructure.",
  },
];

const TECHSTACKS = [
  { image: "typescript.png", name: "TypeScript" },
  { image: "graphql.png", name: "GraphQL" },
  { image: "trpc.png", name: "tRPC" },
  { image: "nextjs.png", name: "Next.js" },
  { image: "expo.png", name: "Expo" },
  { image: "react.png", name: "React.js" },
  { image: "vue.png", name: "Vue.js" },
  { image: "laravel-2.png", name: "Laravel" },
  { image: "inertia.svg", name: "Inertia.js" },
  { image: "livewire.webp", name: "Livewire.js" },
  { image: "tailwind.png", name: "TailwindCSS" },
  { image: "shadcn.png", name: "ShadcnUI" },
  { image: "nextauth.png", name: "NextAuth.js" },
  { image: "react-query.webp", name: "TanStack" },
  { image: "prisma.png", name: "Prisma" },
  { image: "mysql.png", name: "MySQL" },
  { image: "docker.svg", name: "Docker" },
  { image: "git.png", name: "Git" },
  { image: "github actions.png", name: "GH Actions" },
  { image: "doppler.svg", name: "Doppler" },
  { image: "oracle-cloud.webp", name: "Oracle CI" },
  { image: "codex.png", name: "Codex" },
  { image: "antigravity.png", name: "Antigravity" },
  { image: "t3-code.svg", name: "T3 Code" },
];

export function Skills() {
  return (
    <section className="bg-paper-soft px-5 py-20 md:px-8 md:py-28" id="skills">
      {/* ── Section Header ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <div className="container mx-auto mb-16 text-center">
          <span className="inline-block text-[11px] font-semibold tracking-[0.2em] uppercase text-gray-900 bg-gray-100 px-4 py-1.5 rounded-full border border-gray-200 mb-4">
            Expertise
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 tracking-tight mb-3">
            Skills & Stack
          </h2>
          <p className="mx-auto max-w-xl text-[15px] leading-relaxed text-gray-500">
            I&apos;m not just a developer — I&apos;m a digital dreamweaver.
            Crafting immersive online experiences is not just a job but my
            calling.
          </p>
          <div className="flex items-center justify-center gap-2 mt-5">
            <div className="w-10 h-0.5 bg-gray-300 rounded-full" />
            <div className="w-2 h-2 rounded-full bg-gray-900" />
            <div className="w-10 h-0.5 bg-gray-300 rounded-full" />
          </div>
        </div>
      </motion.div>

      {/* ── Tech Stack Icons ── */}
      <div className="container mx-auto mb-20">
        <p className="text-center text-[11px] font-bold tracking-[0.2em] uppercase text-gray-400 mb-8">
          Languages · Frameworks · Tools
        </p>

        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
          {TECHSTACKS.map((tech, index) => (
            <motion.div
              key={tech.name}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
            >
              <div
                className="group flex flex-col items-center gap-2.5 p-4 rounded-2xl
                              bg-gray-50 border border-gray-100
                              hover:bg-surface hover:border-gray-200 hover:shadow-md
                              transition-all duration-300 cursor-default"
              >
                <div
                  className="h-10 w-10 flex items-center justify-center rounded-xl bg-surface shadow-sm border border-gray-100
                                group-hover:scale-110 transition-transform duration-300"
                >
                  <Image
                    width={28}
                    height={28}
                    alt={tech.name}
                    src={`/icons/${tech.image}`}
                    className="object-contain"
                    priority
                  />
                </div>
                <p className="text-[11px] font-medium text-gray-600 text-center leading-tight">
                  {tech.name}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* ── Skill Cards Grid ── */}
      <div className="container mx-auto">
        <div
          className="rounded-2xl border border-gray-100 overflow-hidden shadow-sm
                        grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
        >
          {SKILLS.map((props, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
            >
              <SkillCard {...props} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Skills;
