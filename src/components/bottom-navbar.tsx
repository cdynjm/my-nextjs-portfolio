"use client";

import Link from "next/link";
import {
  AcademicCapIcon,
  BriefcaseIcon,
  CircleStackIcon,
  HomeIcon,
} from "@heroicons/react/24/outline";
import { FaGithub } from "react-icons/fa";
import { useActiveRoute } from "@/lib/use-active-route";

const STACK_HREF = "/#skills";
const BOTTOM_NAV_HREFS = ["/", "/work", STACK_HREF, "/experience", "/github"];

const NAV_ITEMS = [
  { label: "About", href: "/", icon: HomeIcon },
  { label: "Work", href: "/work", icon: BriefcaseIcon },
  { label: "Experience", href: "/experience", icon: AcademicCapIcon },
  { label: "GitHub", href: "/github", icon: FaGithub },
];

export function BottomNavbar() {
  const isActiveHref = useActiveRoute(BOTTOM_NAV_HREFS);

  return (
    <nav
      aria-label="Main navigation"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50 px-3 pt-2"
      style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
    >
      <div className="pointer-events-auto relative mx-auto max-w-xl rounded-2xl border border-gray-200/90 bg-surface/90 shadow-[0_16px_45px_-18px_rgba(0,0,0,0.3)] backdrop-blur-xl">
        <ul className="grid h-16 grid-cols-5 items-center px-2">
          <li>
            <NavItem {...NAV_ITEMS[0]} active={isActiveHref(NAV_ITEMS[0].href)} />
          </li>
          <li>
            <NavItem {...NAV_ITEMS[1]} active={isActiveHref(NAV_ITEMS[1].href)} />
          </li>
          <li className="relative h-full">
            <Link
              href={STACK_HREF}
              aria-current={isActiveHref(STACK_HREF) ? "location" : undefined}
              aria-label="Jump to technology stack"
              className="absolute bottom-0 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-1 whitespace-nowrap"
            >
              <span className={`grid h-[3.75rem] w-[3.75rem] place-items-center rounded-full bg-gray-950 text-white shadow-lg shadow-gray-900/20 ring-4 ring-paper transition-all duration-200 hover:-translate-y-1 ${isActiveHref(STACK_HREF) ? "outline outline-2 outline-gray-500 outline-offset-2" : ""}`}>
                <CircleStackIcon className="h-7 w-7" aria-hidden="true" />
              </span>
              <span className={`text-[10px] font-bold tracking-wide ${isActiveHref(STACK_HREF) ? "text-gray-950" : "text-gray-700"}`}>
                Stack
              </span>
            </Link>
          </li>
          <li>
            <NavItem {...NAV_ITEMS[2]} active={isActiveHref(NAV_ITEMS[2].href)} />
          </li>
          <li>
            <NavItem {...NAV_ITEMS[3]} active={isActiveHref(NAV_ITEMS[3].href)} />
          </li>
        </ul>
      </div>
    </nav>
  );
}

function NavItem({
  label,
  href,
  icon: Icon,
  active,
}: (typeof NAV_ITEMS)[number] & { active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`flex flex-col items-center justify-center gap-1 rounded-xl py-2 text-[10px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-500 ${
        active
          ? "text-gray-950"
          : "text-gray-500 hover:text-gray-900"
      }`}
    >
      <span
        aria-hidden="true"
        className={`h-1 w-1 rounded-full ${active ? "bg-gray-900" : "bg-transparent"}`}
      />
      <Icon className="h-5 w-5" aria-hidden="true" />
      <span>{label}</span>
    </Link>
  );
}

export default BottomNavbar;
