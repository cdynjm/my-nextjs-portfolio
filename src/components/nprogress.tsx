"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

const COMPLETE_EVENT = "portfolio:nprogress-complete";

export function NProgress() {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const previousPath = useRef(pathname);
  const pendingNavigation = useRef(0);
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let incrementTimer = 0;
    let finishTimer = 0;
    let navigationTimeout = 0;

    const complete = () => {
      window.clearInterval(incrementTimer);
      window.clearTimeout(navigationTimeout);
      setProgress(100);
      finishTimer = window.setTimeout(() => {
        setVisible(false);
        setProgress(0);
      }, 180);
    };

    const start = () => {
      window.clearInterval(incrementTimer);
      window.clearTimeout(finishTimer);
      window.clearTimeout(navigationTimeout);
      setVisible(true);
      setProgress(8);
      incrementTimer = window.setInterval(() => {
        setProgress((current) =>
          current >= 90
            ? 90
            : Math.min(90, current + Math.max(1, Math.ceil((90 - current) * 0.12))),
        );
      }, 140);
      navigationTimeout = window.setTimeout(complete, 15_000);
    };

    const onInternalNavigation = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (!(event.target instanceof Element)) return;

      const anchor = event.target.closest<HTMLAnchorElement>("a[href]");
      if (!anchor || anchor.hasAttribute("download") || anchor.target === "_blank") return;

      const target = new URL(anchor.href, window.location.href);
      if (target.origin !== window.location.origin) return;

      const pageChange = target.pathname !== window.location.pathname;
      const pageTopNavigation =
        !target.hash && anchor.getAttribute("href")?.split("?")[0] === target.pathname;
      if (!pageChange && !target.hash && !pageTopNavigation) return;

      event.preventDefault();
      window.clearTimeout(pendingNavigation.current);
      start();

      const href = `${target.pathname}${target.search}${target.hash}`;
      pendingNavigation.current = window.setTimeout(() => {
        pendingNavigation.current = 0;
        router.push(href, { scroll: true });

        if (!pageChange) {
          if (target.hash) {
            const targetId = decodeURIComponent(target.hash.slice(1));
            window.requestAnimationFrame(() => {
              document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth" });
            });
          } else {
            window.scrollTo({ top: 0, left: 0, behavior: "instant" });
          }
          window.dispatchEvent(new Event(COMPLETE_EVENT));
        }
      }, 500);
    };

    const onPopState = () => {
      if (window.location.pathname !== previousPath.current) start();
    };

    window.addEventListener(COMPLETE_EVENT, complete);
    window.addEventListener("popstate", onPopState);
    document.addEventListener("click", onInternalNavigation, true);

    return () => {
      window.clearInterval(incrementTimer);
      window.clearTimeout(finishTimer);
      window.clearTimeout(navigationTimeout);
      window.clearTimeout(pendingNavigation.current);
      window.removeEventListener(COMPLETE_EVENT, complete);
      window.removeEventListener("popstate", onPopState);
      document.removeEventListener("click", onInternalNavigation, true);
    };
  }, [router]);

  useEffect(() => {
    if (previousPath.current !== pathname) {
      previousPath.current = pathname;
      window.dispatchEvent(new Event(COMPLETE_EVENT));
    }
  }, [pathname]);

  if (!visible) return null;

  return (
    <div
      id="nprogress"
      className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-[2px]"
      role="progressbar"
      aria-label="Loading page"
      aria-valuetext="Loading page"
    >
      <div className="nprogress-bar h-full transition-[width] duration-150 ease-out" style={{ width: `${progress}%` }} />
    </div>
  );
}

export default NProgress;
