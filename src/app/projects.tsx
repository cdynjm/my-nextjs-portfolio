"use client";

import { useCallback, useEffect, useState } from "react";
import { ProjectCard } from "@/components";
import { motion } from "framer-motion";
import useEmblaCarousel from "embla-carousel-react";
import { ArrowLeftIcon, ArrowRightIcon } from "@heroicons/react/24/solid";

const PROJECTS = [
  {
    img: "/projects/alma.png",
    title: "ALMA",
    desc: "Automated Leave Management Assistant for the Province of Southern Leyte.",
    tech: [
      "Next.js 16.5.1",
      "React 19.3.1",
      "TypeScript 5",
      "Tailwind CSS 4",
      "MySQL",
      "Prisma 7",
      "tRPC 11",
      "Hono 4",
      "NextAuth.js 4",
      "TanStack Query 5",
      "Drizzle ORM",
      "Zod 4",
      "React Hook Form",
      "ESLint 9",
    ],
    site: "https://alma.southernleyte.org.ph/",
  },
  {
    img: "/projects/aiwms.png",
    title: "AIWMS",
    desc: "AI Virtual Workforce Management System — an AI agents virtual office for connected assistants and workflows.",
    tech: [
      "Next.js 15",
      "App Router",
      "React 19",
      "TypeScript 5",
      "Tailwind CSS 4",
      "Lucide",
      "Phaser 3",
      "MySQL 8",
      "Prisma ORM 6",
      "Auth.js v5",
      "Node.js Worker",
      "PWA",
      "C# Windows Forms",
      "PowerShell",
      ".NET Framework",
      "Node.js 20+",
      "Docker",
      "Node.js 22",
    ],
  },
  {
    img: "/projects/slgovhub.png",
    title: "SLGOVHUB",
    desc: "Landing page with AI Agent and list of all portals, developed for the Province of Southern Leyte.",
    tech: [
      "Next.js 16",
      "App Router",
      "React 19",
      "TypeScript",
      "JavaScript",
      "Node.js",
      "Tailwind CSS",
      "PostCSS",
      "Google GenAI SDK",
      "Groq SDK",
      "Framer Motion",
      "Lenis",
      "Lottie React",
      "Iconify",
      "Lucide React",
      "ESLint",
    ],
    site: "https://promotors.southernleyte.org.ph/",
  },
  {
    img: "/projects/promotors-2.png",
    title: "PROMOTORS",
    desc: "A comprehensive system for managing and monitoring equipment, fuel, oil and other inventory, developed for the Province of Southern Leyte.",
    tech: [
      "TypeScript",
      "Next.js 16.5.1",
      "React 19.2.3",
      "Node.js 22",
      "Tailwind CSS 4",
      "tRPC 11",
      "Hono 4",
      "TanStack Query 5",
      "Prisma 7",
      "MySQL/MariaDB",
      "NextAuth.js 4",
      "React Hook Form",
      "Zod",
      "ApexCharts",
    ],
    site: "https://promotors.southernleyte.org.ph/",
  },
  {
    img: "/projects/budgetrack-2.png",
    title: "BudgeTRACK",
    desc: "A comprehensive system for managing and monitoring budget allocations and expenditures, developed for the Province of Southern Leyte.",
    tech: [
      "Next.js 16.4.6",
      "React 19.2.3",
      "TypeScript",
      "Node.js",
      "Tailwind CSS 4",
      "shadcn/ui",
      "Radix UI",
      "Prisma 7.10.1",
      "MySQL/MariaDB",
      "PostgreSQL",
      "Drizzle ORM",
      "tRPC 11",
      "Hono 4",
      "NextAuth.js 4",
      "TanStack Query 5",
      "React Hook Form",
      "Zod 4",
      "Recharts",
      "ApexCharts",
      "ESLint 9",
    ],
    site: "https://budgetrack.southernleyte.org.ph/",
  },
  {
    img: "/projects/dota-2.png",
    title: "DOTA | DTS",
    desc: "A comprehensive system for tracking documents and transactions using QR Code, developed for the Province of Southern Leyte.",
    tech: [
      "PHP",
      "Laravel 13",
      "Livewire 3",
      "Blade",
      "MySQL",
      "JavaScript",
      "React.js",
      "Next.js",
      "Vite",
      "Bootstrap 5",
      "SCSS",
      "jQuery",
      "Axios",
      "Laravel Sanctum",
      "Chatify",
    ],
    site: "https://dts.southernleyte.org.ph/",
  },
  {
    img: "/projects/stockpilot.png",
    title: "StockPilot",
    desc: "A SaaS platform for business inventory management.",
    tech: [
      "PHP 8.3",
      "Laravel 13",
      "Inertia.js 2",
      "React 19",
      "Tailwind CSS 4",
      "MySQL 8 / MariaDB",
      "Node.js 22",
      "Vite 6",
      "Wayfinder",
      "Laravel Octane",
      "Laravel Socialite",
      "Radix UI",
      "Lucide React",
      "Geist Variable",
      "Composer 2",
    ],
    site: "https://stockpilot-business.vercel.app/",
  },
  {
    img: "/projects/solepgea-2.png",
    title: "SOLEPGEA",
    desc: "A comprehensive system for managing and monitoring contributions & loans of employees, developed for the Province of Southern Leyte.",
    tech: [
      "PHP 8.2",
      "Laravel 12",
      "MySQL",
      "React 19",
      "TypeScript 5",
      "Inertia.js 2",
      "Tailwind CSS 4",
      "Vite 7",
      "Pest 3",
      "PHPUnit",
      "Node.js",
      "npm",
    ],
    site: "https://solepgea.southernleyte.org.ph/",
  },
];

export function Projects() {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: "center",
    startIndex: 1,
    skipSnaps: false,
  });

  const [selectedIndex, setSelectedIndex] = useState(1);
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([]);

  const scrollTo = useCallback(
    (index: number) => emblaApi?.scrollTo(index),
    [emblaApi],
  );
  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    const syncCarousel = () => {
      setScrollSnaps(emblaApi.scrollSnapList());
      onSelect();
    };
    const frame = window.requestAnimationFrame(syncCarousel);
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", syncCarousel);
    return () => {
      window.cancelAnimationFrame(frame);
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", syncCarousel);
    };
  }, [emblaApi, onSelect]);

  return (
    <section
      className="relative py-16 md:py-28 px-4 md:px-8 bg-paper-alt overflow-hidden"
      id="projects"
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 -right-32 w-[500px] h-[500px] rounded-full bg-gray-100 opacity-60 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-[400px] h-[400px] rounded-full bg-gray-200 opacity-50 blur-3xl" />
      </div>

      <div className="relative container mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="mb-16"
        >
          <div className="flex flex-col items-center text-center gap-4">
            <span className="text-[11px] font-semibold tracking-[0.2em] uppercase text-gray-900 bg-gray-100 px-4 py-1.5 rounded-full border border-gray-200">
              Portfolio
            </span>

            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 tracking-tight leading-tight">
              Featured Projects
            </h2>

            <p className="max-w-lg text-[15px] leading-relaxed text-gray-500">
              Whether you need a powerful web system built from scratch or a
              website refreshed, I&apos;m here to bring your digital vision to
              life.
            </p>

            <div className="flex items-center gap-2 mt-2">
              <div className="w-10 h-0.5 bg-gray-300 rounded-full" />
              <div className="w-2 h-2 rounded-full bg-gray-900" />
              <div className="w-10 h-0.5 bg-gray-300 rounded-full" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <div className="overflow-hidden" ref={emblaRef}>
            <div className="flex items-center py-4">
              {PROJECTS.map((props, idx) => (
                <div
                  key={idx}
                  className="flex-[0_0_88%] min-w-0 sm:flex-[0_0_70%] md:flex-[0_0_58%] lg:flex-[0_0_48%] xl:flex-[0_0_42%] px-1 md:px-3"
                >
                  <ProjectCard {...props} isActive={idx === selectedIndex} />
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-center gap-6 mt-10">
            <button
              onClick={scrollPrev}
              aria-label="Previous project"
              className="hidden md:flex w-10 h-10 rounded-full border border-gray-200 items-center justify-center
                         text-gray-600 hover:text-gray-900 hover:border-gray-300 hover:bg-gray-100
                         transition-colors duration-200"
            >
              <ArrowLeftIcon className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2">
              {scrollSnaps.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => scrollTo(idx)}
                  aria-label={`Go to project ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    idx === selectedIndex
                      ? "w-6 bg-gray-900"
                      : "w-1.5 bg-gray-300 hover:bg-gray-400"
                  }`}
                />
              ))}
            </div>

            <button
              onClick={scrollNext}
              aria-label="Next project"
              className="hidden md:flex w-10 h-10 rounded-full border border-gray-200 items-center justify-center
                         text-gray-600 hover:text-gray-900 hover:border-gray-300 hover:bg-gray-100
                         transition-colors duration-200"
            >
              <ArrowRightIcon className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export default Projects;
