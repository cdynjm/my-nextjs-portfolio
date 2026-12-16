"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const NAVIGATION_HREFS = [
  "/",
  "/work",
  "/#skills",
  "/experience",
  "/github",
  "/work#contact",
];

export function useActiveRoute(navigationHrefs: readonly string[] = NAVIGATION_HREFS) {
  const pathname = usePathname() || "/";
  const [hash, setHash] = useState("");

  useEffect(() => {
    const syncHash = () => setHash(window.location.hash);
    const syncFromInternalLink = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (!(event.target instanceof Element)) return;

      const anchor = event.target.closest<HTMLAnchorElement>("a[href]");
      if (!anchor) return;

      const targetUrl = new URL(anchor.href, window.location.href);
      if (targetUrl.origin === window.location.origin) setHash(targetUrl.hash);
    };

    syncHash();
    window.addEventListener("hashchange", syncHash);
    window.addEventListener("popstate", syncHash);
    document.addEventListener("click", syncFromInternalLink);

    return () => {
      window.removeEventListener("hashchange", syncHash);
      window.removeEventListener("popstate", syncHash);
      document.removeEventListener("click", syncFromInternalLink);
    };
  }, [pathname]);

  return useCallback(
    (href: string) => {
      const [targetPath, targetFragment] = href.split("#");
      if (pathname !== targetPath) return false;
      if (targetFragment) return hash === `#${targetFragment}`;
      if (!hash) return true;

      const fragmentHasOwnNavItem = navigationHrefs.some((navHref) => {
        const [navPath, navFragment] = navHref.split("#");
        return navPath === pathname && navFragment && hash === `#${navFragment}`;
      });

      return !fragmentHasOwnNavItem;
    },
    [hash, navigationHrefs, pathname],
  );
}
