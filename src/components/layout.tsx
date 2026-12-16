"use client";

import React, {
  createContext,
  useCallback,
  useEffect,
  useSyncExternalStore,
} from "react";

type ThemeContextValue = {
  dark: boolean;
  toggleTheme: () => void;
};

export const ThemeContext = createContext<ThemeContextValue>({
  dark: false,
  toggleTheme: () => undefined,
});

function subscribeToTheme(onChange: () => void) {
  window.addEventListener("portfolio-theme-change", onChange);
  return () => window.removeEventListener("portfolio-theme-change", onChange);
}

function getThemeSnapshot() {
  return window.localStorage.getItem("portfolio-theme") === "dark";
}

function getServerThemeSnapshot() {
  return false;
}

export function Layout({ children }: { children: React.ReactNode }) {
  const dark = useSyncExternalStore(
    subscribeToTheme,
    getThemeSnapshot,
    getServerThemeSnapshot,
  );

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }, [dark]);

  const toggleTheme = useCallback(() => {
    const next = !getThemeSnapshot();
    window.localStorage.setItem("portfolio-theme", next ? "dark" : "light");
    window.dispatchEvent(new Event("portfolio-theme-change"));
  }, []);

  return (
    <ThemeContext.Provider value={{ dark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export default Layout;
