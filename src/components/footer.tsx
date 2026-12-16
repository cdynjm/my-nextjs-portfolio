"use client";

import { FaGithub, FaFacebookF, FaLinkedinIn, FaTiktok } from "react-icons/fa";
import Link from "next/link";

const CURRENT_YEAR = new Date().getFullYear();

const NAV_LINKS = [
  { label: "About",      href: "/" },
  { label: "Work",       href: "/work" },
  { label: "Tech Stack", href: "/#skills" },
  { label: "Experience", href: "/experience" },
  { label: "GitHub",     href: "/github" },
  { label: "Contact",    href: "/work#contact" },
];

const SOCIALS = [
  { icon: FaGithub,    href: "https://github.com/cdynjm",                             label: "GitHub" },
  { icon: FaFacebookF, href: "https://www.facebook.com/jem.cdyn",                    label: "Facebook" },
  { icon: FaLinkedinIn,href: "https://www.linkedin.com/in/jemuel-cadayona-60b128318/",label: "LinkedIn" },
  { icon: FaTiktok,    href: "https://www.tiktok.com/@jemcdyn",                       label: "TikTok" },
];

export function Footer() {
  return (
    <footer className="bg-ink px-5 pb-28 pt-14 text-white md:px-8 md:pb-32">
      <div className="container mx-auto">

        {/* ── Top row ── */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-10 mb-10">

          {/* Brand */}
          <div className="max-w-xs">
            <p className="text-[18px] font-extrabold tracking-tight mb-2">
              JEM<span className="text-gray-300">.</span>CDYN
              <span className="ml-1.5 text-[10px] font-semibold tracking-[0.18em] uppercase text-gray-500 align-middle">Dev</span>
            </p>
            <p className="text-[13px] text-gray-400 leading-relaxed">
              Building efficient, user-centric web applications with clean, scalable code.
            </p>
          </div>

          {/* Nav links */}
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {NAV_LINKS.map(({ label, href }) => (
              <Link
                key={label}
                href={href}
                className="text-[12px] font-medium text-gray-400 hover:text-white transition-colors duration-150"
              >
                {label}
              </Link>
            ))}
          </div>

          {/* Socials */}
          <div className="flex gap-2">
            {SOCIALS.map(({ icon: Icon, href, label }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="w-8 h-8 rounded-lg bg-surface/5 hover:bg-surface/15 text-gray-400 hover:text-white
                           flex items-center justify-center border border-surface/10 transition-all duration-200"
              >
                <Icon size={13} />
              </a>
            ))}
          </div>
        </div>

        {/* ── Divider ── */}
        <div className="h-px bg-surface/10 mb-6" />

        {/* ── Bottom row ── */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-[11px] text-gray-500">
            &copy; {CURRENT_YEAR} Jemuel Cadayona. All rights reserved.
          </p>
          <p className="text-[11px] text-gray-600">
            Built with{" "}
            <a href="https://nextjs.org/" target="_blank" rel="noopener noreferrer"
              className="text-gray-500 hover:text-gray-300 transition-colors">
              Next.js
            </a>
            {" & "}
            <a href="https://tailwindcss.com/" target="_blank" rel="noopener noreferrer"
              className="text-gray-500 hover:text-gray-300 transition-colors">
              Tailwind CSS
            </a>
          </p>
        </div>

      </div>
    </footer>
  );
}

export default Footer;
