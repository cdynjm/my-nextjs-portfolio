"use client";

import Image from "next/image";
import {
  MapPinIcon,
  BriefcaseIcon,
  AcademicCapIcon,
  FolderIcon,
} from "@heroicons/react/24/solid";
import { useEffect, useState } from "react";
import { AIChatbox } from "@/components/ai-chatbox";
import { motion } from "framer-motion";

function Hero() {
  const [showSidePortrait, setShowSidePortrait] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const portraitInterval = window.setInterval(() => {
      setShowSidePortrait((showingSidePortrait) => !showingSidePortrait);
    }, 5000);

    return () => window.clearInterval(portraitInterval);
  }, []);

  const fullText = "Systems, Infrastructure & AI Consultant";
  const [displayedText, setDisplayedText] = useState("");

  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      setDisplayedText(fullText.slice(0, index + 1));
      index++;
      if (index >= fullText.length) clearInterval(interval);
    }, 100);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="bg-paper">
      <section className="mx-auto max-w-6xl px-5 pt-4 md:px-8 md:pt-5">
        <AIChatbox />
      </section>
      {/* ── Thin divider ── */}
      <div className="max-w-5xl mx-auto px-6">
        <div className="h-px bg-gray-100 my-2" />
      </div>

      {/* ── Profile Section ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5, delay: 0.5 }}
      >
        <div className="container mx-auto grid min-h-[72vh] w-full max-w-6xl grid-cols-1 items-center gap-10 px-5 py-12 md:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 lg:py-16">
          {/* Left — Info */}
          <div className="order-2 flex flex-col items-center text-center lg:order-1 lg:items-start lg:text-left">
            <hr className="mb-6 border-gray-100 w-full lg:hidden" />

            {/* Name block */}
            <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-gray-300 bg-surface/70 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.13em] text-gray-950">
              <span className="h-1.5 w-1.5 rounded-full bg-gray-900" />
              Freelance | Consultant · So. Leyte, PH
            </p>
            <h1 className="mb-2 text-5xl font-extrabold leading-[0.95] tracking-[-0.06em] text-gray-950 sm:text-6xl md:text-7xl xl:text-[5.5rem]">
              Jemuel
              <span className="block text-gray-900">Cadayona</span>
            </h1>
            <p className="mb-5 font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-gray-500">
              {displayedText}
              <span className="animate-pulse text-gray-800">|</span>
            </p>

            <p className="mb-6 max-w-xl text-[15px] leading-7 text-gray-600 md:text-base">
              I design and build useful digital products—from polished web
              experiences to the systems that help teams get important work
              done.
            </p>

            {/* Role cards */}
            <div className="mb-6 grid w-full max-w-xl gap-2 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-2xl border border-gray-200/80 bg-surface/75 px-4 py-3 text-left">
                <MapPinIcon className="h-4 w-4 shrink-0 text-gray-900" />
                <div>
                  <p className="mb-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-gray-400">
                    OFFICE
                  </p>
                  <p className="text-xs font-bold leading-5 text-gray-800">
                    Provincial Systems Administrators Office
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-2xl border border-gray-200/80 bg-surface/75 px-4 py-3 text-left">
                <BriefcaseIcon className="h-4 w-4 shrink-0 text-gray-900" />
                <div>
                  <p className="mb-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-gray-400">
                    DESIGNATION
                  </p>
                  <p className="text-xs leading-5 text-gray-800">
                    Systems, Infrastructure & AI Consultant
                  </p>
                </div>
              </div>
            </div>

            <div className="mb-5 h-px w-full max-w-xl bg-gray-200/80" />

            {/* Details */}
            <div className="mb-7 flex flex-col items-start gap-2.5">
              <div className="flex items-center gap-3">
                <MapPinIcon className="h-3.5 w-3.5 shrink-0 text-gray-900" />
                <span className="text-[13px] text-gray-500">
                  Capitol Site, Southern Leyte PH
                </span>
              </div>
              <div className="flex items-center gap-3">
                <AcademicCapIcon className="h-3.5 w-3.5 shrink-0 text-gray-900" />
                <span className="text-[13px] text-gray-500">
                  Graduated, Cum Laude (BSIT)
                </span>
              </div>
              <div className="flex items-center gap-3">
                <FolderIcon className="h-3.5 w-3.5 shrink-0 text-gray-900" />
                <a
                  href="/resume/Cadayona-Resume-Systems-Infrastructure-AI-Consultant.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[13px] text-gray-800 font-medium underline underline-offset-4 hover:text-gray-500 transition-colors"
                >
                  My Resume
                </a>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-3 lg:justify-start">
              <a
                href="/work#projects"
                className="inline-flex items-center gap-2 rounded-full bg-gray-950 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-gray-900/10 transition hover:-translate-y-0.5 hover:bg-gray-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900"
              >
                View selected work
                <span aria-hidden="true">↗</span>
              </a>
              <a
                href="/work#contact"
                className="inline-flex items-center rounded-full border border-gray-300 bg-surface/70 px-5 py-3 text-sm font-bold text-gray-800 transition hover:-translate-y-0.5 hover:border-gray-400 hover:bg-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900"
              >
                Let&apos;s talk
              </a>
            </div>
          </div>

          {/* Right — Photo, transparent bg, no frame */}
          <div className="flex flex-col items-center order-1 lg:order-2">
            <div className="relative isolate">
              {/* Ambient blob */}
              <div className="absolute inset-0 -z-10 scale-90 translate-y-4 rounded-full bg-gray-100 blur-2xl opacity-80" />

              {/* Large solid circle ring */}
              <div className="absolute inset-0 -z-10 m-auto w-[280px] h-[280px] lg:w-[380px] lg:h-[380px] rounded-full border-2 border-gray-100 lg:border-gray-200 hidden lg:block" />

              {/* Dashed outer ring */}
              <div className="absolute inset-0 -z-10 m-auto w-[310px] h-[310px] lg:w-[420px] lg:h-[420px] rounded-full border border-dashed border-gray-200 lg:border-gray-300 opacity-80 hidden lg:block" />

              {/* Floating accent circles */}
              <div className="absolute top-8 -right-4 -z-10 w-16 h-16 rounded-full bg-gray-100 opacity-90" />
              <div className="absolute bottom-12 -left-4 -z-10 w-10 h-10 rounded-full bg-gray-200 opacity-90" />

              {/* Dot grid top-right */}
              <div
                className="absolute top-0 right-0 w-24 h-24 z-0 opacity-55"
                style={{
                  backgroundImage:
                    "radial-gradient(circle, #9ca3af 1px, transparent 1px)",
                  backgroundSize: "10px 10px",
                }}
              />

              {/* Dot grid bottom-left */}
              <div
                className="absolute bottom-0 left-0 w-20 h-20 z-0 opacity-40"
                style={{
                  backgroundImage:
                    "radial-gradient(circle, #9ca3af 1px, transparent 1px)",
                  backgroundSize: "10px 10px",
                }}
              />

              {/* Image (always above background layers) */}
              <div
                className="relative"
                onMouseEnter={() => setShowSidePortrait(true)}
              >
                <div className="absolute inset-0 -z-10 scale-90 translate-y-4 rounded-full bg-gray-100 blur-2xl opacity-80" />
                <div className="absolute inset-0 -z-10 m-auto w-[280px] h-[280px] lg:w-[380px] lg:h-[380px] rounded-full border-2 border-gray-100 lg:border-gray-200 hidden lg:block" />
                <div className="absolute inset-0 -z-10 m-auto w-[310px] h-[310px] lg:w-[420px] lg:h-[420px] rounded-full border border-dashed border-gray-200 lg:border-gray-300 opacity-80 hidden lg:block" />
                <div className="absolute top-8 -right-4 -z-10 w-16 h-16 rounded-full bg-gray-100 opacity-90" />
                <div className="absolute bottom-12 -left-4 -z-10 w-10 h-10 rounded-full bg-gray-200 opacity-90" />

                <div
                  className="absolute top-0 right-0 w-24 h-24 -z-10 opacity-25"
                  style={{
                    backgroundImage:
                      "radial-gradient(circle, #9ca3af 1px, transparent 1px)",
                    backgroundSize: "10px 10px",
                  }}
                />
                <div
                  className="absolute bottom-0 left-0 w-20 h-20 -z-10 opacity-20"
                  style={{
                    backgroundImage:
                      "radial-gradient(circle, #9ca3af 1px, transparent 1px)",
                    backgroundSize: "10px 10px",
                  }}
                />

                <Image
                  width={1024}
                  height={1024}
                  alt="Jemuel Cadayona, front-facing portrait"
                  src="/image/me-2.png"
                  className={`h-[18rem] sm:h-[22rem] lg:h-[30rem] w-auto mx-auto object-contain drop-shadow-xl relative
               transition-opacity duration-500 ease-in-out ${
                 showSidePortrait ? "opacity-0" : "opacity-100"
               }`}
                  priority
                />
                <Image
                  width={1024}
                  height={1024}
                  alt="Jemuel Cadayona, upward-gazing portrait"
                  src="/image/me.png"
                  className="h-[18rem] sm:h-[22rem] lg:h-[30rem] w-auto mx-auto object-contain drop-shadow-xl
               absolute inset-0 m-auto
               transition-opacity duration-500 ease-in-out"
                  style={{ opacity: showSidePortrait ? 1 : 0 }}
                />
              </div>
            </div>

          </div>
        </div>
      </motion.div>
    </header>
  );
}

export default Hero;
