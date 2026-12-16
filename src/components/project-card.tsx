"use client";

import Image from "next/image";
import { ArrowUpRightIcon } from "@heroicons/react/24/solid";

interface ProjectCardProps {
  img: string;
  title: string;
  desc: string;
  tech: string[];
  site?: string;
  isActive?: boolean;
}

export function ProjectCard({ img, title, desc, tech, site, isActive = true }: ProjectCardProps) {
  const cardClassName = `group project-card-group relative flex flex-col h-full w-full bg-surface border border-gray-100 rounded-2xl overflow-hidden
                 shadow-sm transition-all duration-500 ease-out
                 ${isActive
                   ? "shadow-xl scale-100 opacity-100"
                   : "shadow-sm scale-[0.92] opacity-65 hover:opacity-90"
                 }`;

  const cardContent = (
    <>
      <div className={`project-mockup-stage relative flex items-center justify-center overflow-hidden bg-gray-50 transition-all duration-500 ${isActive ? "h-64 md:h-80" : "h-48 md:h-56"}`}>
        <div className="project-mockup-frame flex h-[86%] w-[92%] flex-col overflow-hidden rounded-xl border border-gray-200 bg-surface shadow-lg">
          <div aria-hidden="true" className="flex h-6 shrink-0 items-center gap-1.5 border-b border-gray-200 bg-gray-100 px-3">
            <span className="h-1.5 w-1.5 rounded-full bg-gray-300" />
            <span className="h-1.5 w-1.5 rounded-full bg-gray-300" />
            <span className="h-1.5 w-1.5 rounded-full bg-gray-300" />
          </div>
          <div className="relative min-h-0 flex-1 bg-surface">
            <Image
              src={img}
              alt={`${title} project screenshot`}
              fill
              sizes="(max-width: 768px) 90vw, 760px"
              className="object-contain p-1"
            />
          </div>
        </div>

        {isActive && site && (
          <div className="absolute top-3 right-3 bg-surface rounded-full p-1.5 shadow-md
                          opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0
                          transition-all duration-300">
            <ArrowUpRightIcon className="w-4 h-4 text-gray-800" />
          </div>
        )}
      </div>

      <div className={`flex flex-col flex-grow gap-3 transition-all duration-500 ${isActive ? "p-6" : "p-4"}`}>
        <h3 className={`font-bold text-gray-900 uppercase transition-all duration-500 ${isActive ? "text-base tracking-widest" : "text-xs tracking-wide"}`}>
          {title}
        </h3>

        <div className={`h-0.5 bg-gray-900 rounded-full transition-all duration-300 ${isActive ? "w-10 group-hover:w-14" : "w-6"}`} />

        {isActive && (
          <p className="text-[13px] leading-relaxed text-gray-500 flex-grow">
            {desc}
          </p>
        )}

        {isActive && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {tech.map((item, i) => (
              <span
                key={i}
                className="text-[11px] font-medium px-2.5 py-1 rounded-full
                           bg-gray-100 text-gray-600 tracking-wide"
              >
                {item}
              </span>
            ))}
          </div>
        )}
      </div>

        {isActive && site && (
        <div className="px-6 pb-6">
          <div className="flex items-center gap-1.5 text-[12px] font-semibold text-gray-900
                          group-hover:text-gray-950 transition-colors tracking-wide uppercase">
            <span>View Live Site</span>
            <ArrowUpRightIcon className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
        </div>
      )}
    </>
  );

  if (!site) {
    return <article className={cardClassName}>{cardContent}</article>;
  }

  return (
    <a href={site} target="_blank" rel="noopener noreferrer" className={`${cardClassName} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-500 focus-visible:ring-offset-4`}>
      {cardContent}
    </a>
  );
}

export default ProjectCard;
