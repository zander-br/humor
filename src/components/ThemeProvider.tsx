"use client";

import { createContext, useContext, useEffect, useState } from "react";

export type ThemeMode = "system" | "light" | "dark";

interface ThemeContextValue {
  /** Resolved theme applied to the UI ("light" or "dark") */
  theme: "light" | "dark";
  /** Current user preference, including "system" */
  mode: ThemeMode;
  cycleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  mode: "system",
  cycleTheme: () => {},
});

export function useTheme() {
  return useContext(ThemeContext);
}

function getSystemDark(): boolean {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function applyTheme(dark: boolean) {
  document.documentElement.classList.toggle("dark", dark);
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>("system");
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    // Read stored preference; treat null / "system" as system mode
    let stored: ThemeMode = "system";
    try {
      const raw = localStorage.getItem("theme") as ThemeMode | null;
      if (raw === "light" || raw === "dark") stored = raw;
    } catch {
      // localStorage might be blocked
    }

    setMode(stored);

    const resolved: "light" | "dark" =
      stored === "system"
        ? getSystemDark() ? "dark" : "light"
        : stored;

    setTheme(resolved);
    applyTheme(resolved === "dark");

    // Follow OS changes only when in system mode
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = (e: MediaQueryListEvent) => {
      setMode((current) => {
        if (current === "system") {
          const next: "light" | "dark" = e.matches ? "dark" : "light";
          setTheme(next);
          applyTheme(e.matches);
        }
        return current;
      });
    };

    mq.addEventListener("change", handleChange);
    return () => mq.removeEventListener("change", handleChange);
  }, []);

  /** Cycles: system → light → dark → system */
  const cycleTheme = () => {
    const order: ThemeMode[] = ["system", "light", "dark"];
    const next = order[(order.indexOf(mode) + 1) % order.length];

    setMode(next);

    const resolved: "light" | "dark" =
      next === "system"
        ? getSystemDark() ? "dark" : "light"
        : next;

    setTheme(resolved);
    applyTheme(resolved === "dark");

    try {
      if (next === "system") {
        localStorage.removeItem("theme");
      } else {
        localStorage.setItem("theme", next);
      }
    } catch {
      // localStorage might be blocked
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, mode, cycleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
