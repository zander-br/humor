"use client";

import { Sun, Moon, Monitor } from "lucide-react";
import { useTheme, type ThemeMode } from "@/components/ThemeProvider";

const labels: Record<ThemeMode, string> = {
  system: "Seguindo tema do dispositivo – clique para tema claro",
  light: "Tema claro – clique para tema escuro",
  dark: "Tema escuro – clique para seguir o dispositivo",
};

export function ThemeToggle() {
  const { mode, cycleTheme } = useTheme();

  return (
    <button
      onClick={cycleTheme}
      className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
      aria-label={labels[mode]}
      title={labels[mode]}
    >
      {mode === "dark" ? (
        <Moon size={18} className="text-indigo-400" />
      ) : mode === "light" ? (
        <Sun size={18} className="text-amber-400" />
      ) : (
        <Monitor size={18} className="text-gray-500 dark:text-slate-400" />
      )}
    </button>
  );
}
