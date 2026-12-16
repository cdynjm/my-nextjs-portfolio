"use client";

import React from "react";
import Link from "next/link";
import { XMarkIcon, Bars3Icon } from "@heroicons/react/24/solid";
import { MoonIcon, SunIcon } from "@heroicons/react/24/outline";
import { FaGithub, FaFacebook } from "react-icons/fa";
import { ThemeContext } from "@/components/layout";
import { useActiveRoute } from "@/lib/use-active-route";

const NAV_MENU = [
  { name: "About", href: "/" },
  { name: "Work", href: "/work" },
  { name: "Stack", href: "/#skills" },
  { name: "Experience", href: "/experience" },
  { name: "GitHub", href: "/github" },
  { name: "Contact", href: "/work#contact" },
];

export function Navbar() {
  const { dark, toggleTheme } = React.useContext(ThemeContext);
  const isActiveHref = useActiveRoute();
  const [open, setOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);

  const handleOpen = () => setOpen((cur) => !cur);

  React.useEffect(() => {
    const onResize = () => window.innerWidth >= 960 && setOpen(false);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      aria-label="Primary navigation"
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? "border-b border-gray-200/80 bg-paper/90 shadow-sm backdrop-blur-xl"
          : "border-b border-gray-200/70 bg-paper"
      }`}
    >
      <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:px-8">
        {/* Logo */}
        <Link
          href="/#top"
          className="text-[15px] font-extrabold tracking-tight text-gray-950 transition-opacity hover:opacity-75"
        >
          JEM<span className="text-gray-800">.</span>CDYN
          <span className="ml-1.5 text-[10px] font-semibold tracking-[0.18em] uppercase text-gray-400 align-middle">
            Dev
          </span>
        </Link>

        {/* Desktop nav links */}
        <ul className="hidden items-center gap-0.5 xl:flex">
          {NAV_MENU.map(({ name, href }) => (
            <li key={name}>
              <Link
                href={href}
                aria-current={isActiveHref(href) ? "page" : undefined}
                className={`rounded-full px-2.5 py-2 text-[12px] font-semibold transition 2xl:px-3 ${
                  isActiveHref(href)
                    ? "bg-gray-100 text-gray-950"
                    : "text-gray-600 hover:bg-surface hover:text-gray-950"
                }`}
              >
                {name}
              </Link>
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
          aria-pressed={dark}
          className="ml-auto mr-2 grid h-10 w-10 place-items-center rounded-full border border-gray-200 bg-surface text-gray-800 transition hover:bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900 xl:ml-0"
        >
          {dark ? (
            <SunIcon className="h-5 w-5" aria-hidden="true" />
          ) : (
            <MoonIcon className="h-5 w-5" aria-hidden="true" />
          )}
        </button>

        {/* Desktop social buttons */}
        <div className="hidden items-center gap-2 xl:flex">
          <a
            href="https://www.facebook.com/jem.cdyn"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-[12px] font-semibold text-gray-600 hover:text-gray-900 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-all duration-150"
          >
            <FaFacebook className="w-3.5 h-3.5" />
            Facebook
          </a>
          <a
            href="https://github.com/cdynjm"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-[12px] font-semibold text-white bg-gray-900 hover:bg-gray-700 px-3.5 py-1.5 rounded-lg transition-all duration-150"
          >
            <FaGithub className="w-3.5 h-3.5" />
            GitHub
          </a>
        </div>

        {/* Mobile hamburger */}
        <button
          onClick={handleOpen}
          className="rounded-full p-2 text-gray-700 transition-colors hover:bg-surface xl:hidden"
          aria-label="Toggle menu"
        >
          {open ? (
            <XMarkIcon className="h-5 w-5" />
          ) : (
            <Bars3Icon className="h-5 w-5" />
          )}
        </button>
      </div>

      {/* Mobile menu */}
      <div
        className={`overflow-hidden transition-all duration-300 ease-in-out xl:hidden ${
          open ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="container mx-auto max-w-7xl border-t border-gray-200/70 px-5 pb-5 pt-3 md:px-8">
          <ul className="flex flex-col gap-1 mb-4">
            {NAV_MENU.map(({ name, href }) => (
              <li key={name}>
                <Link
                  href={href}
                  onClick={() => setOpen(false)}
                  aria-current={isActiveHref(href) ? "page" : undefined}
                  className={`block rounded-lg px-3 py-2 text-[13px] font-medium transition-all duration-150 ${
                    isActiveHref(href)
                      ? "bg-gray-100 text-gray-950"
                      : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                  }`}
                >
                  {name}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2 pt-3 border-t border-gray-100">
            <a
              href="https://www.facebook.com/jem.cdyn3"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-[12px] font-semibold text-gray-600 hover:text-gray-900 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-all duration-150"
            >
              <FaFacebook className="w-3.5 h-3.5" />
              Facebook
            </a>
            <a
              href="https://github.com/cdynjm"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-[12px] font-semibold text-white bg-gray-900 hover:bg-gray-700 px-3.5 py-1.5 rounded-lg transition-all duration-150"
            >
              <FaGithub className="w-3.5 h-3.5" />
              GitHub
            </a>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
