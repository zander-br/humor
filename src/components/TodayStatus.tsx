"use client";

import { Plus, Eye, Pencil } from "lucide-react";
import { classifyScore, getScoreColor, SCORE_EMOJI } from "@/lib/scoring";
import type { MoodEntry } from "@/types";

interface TodayStatusProps {
  todayEntry: MoodEntry | null;
  onRegister: () => void;
  onViewToday: () => void;
  onEditToday: () => void;
}

export function TodayStatus({ todayEntry, onRegister, onViewToday, onEditToday }: TodayStatusProps) {
  const today = new Date();
  const weekday = today.toLocaleDateString("pt-BR", { weekday: "long" });
  const dateStr = today.toLocaleDateString("pt-BR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  if (todayEntry) {
    const classification = classifyScore(todayEntry.score);
    const scoreColor = getScoreColor(todayEntry.score);
    const emoji = SCORE_EMOJI[classification];

    return (
      <div
        className="rounded-3xl p-5 sm:p-6 relative overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${scoreColor}18, ${scoreColor}08)`,
          border: `1.5px solid ${scoreColor}30`,
        }}
      >
        {/* Decorative circle */}
        <div
          className="absolute -top-8 -right-8 w-32 h-32 rounded-full opacity-10"
          style={{ backgroundColor: scoreColor }}
        />

        <div className="relative">
          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1 capitalize">
            {weekday}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{dateStr}</p>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-sm"
                style={{ backgroundColor: `${scoreColor}20` }}
              >
                {emoji}
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 font-medium mb-0.5">
                  Humor de hoje
                </p>
                <div className="flex items-baseline gap-1.5">
                  <span
                    className="text-3xl font-bold"
                    style={{ color: scoreColor }}
                  >
                    {todayEntry.score}
                  </span>
                  <span className="text-sm text-gray-400 dark:text-gray-500">/100</span>
                </div>
                <p className="text-sm font-semibold" style={{ color: scoreColor }}>
                  {classification}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <button
                onClick={onViewToday}
                className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/80 dark:bg-slate-900/60 hover:bg-white dark:hover:bg-slate-900 border border-gray-200/60 dark:border-slate-600/60 text-gray-700 dark:text-gray-200 font-semibold text-sm transition-all shadow-sm hover:shadow"
              >
                <Eye size={15} />
                Ver
              </button>
              <button
                onClick={onEditToday}
                className="flex items-center gap-2 px-4 py-2.5 rounded-2xl text-white font-semibold text-sm transition-all shadow-md hover:opacity-90"
                style={{
                  background: `linear-gradient(135deg, ${scoreColor}, ${scoreColor}cc)`,
                }}
              >
                <Pencil size={14} />
                Editar
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-3xl p-5 sm:p-6 relative overflow-hidden bg-gradient-to-br from-violet-600 to-purple-700 text-white">
      {/* Decorative elements */}
      <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/5 rounded-full" />
      <div className="absolute -bottom-6 -left-6 w-24 h-24 bg-white/5 rounded-full" />

      <div className="relative">
        <p className="text-xs font-semibold text-violet-200 uppercase tracking-wider mb-1 capitalize">
          {weekday}
        </p>
        <p className="text-sm text-violet-200 mb-4">{dateStr}</p>

        <div className="flex items-center justify-between">
          <div>
            <p className="text-lg font-bold mb-1">
              Como você está hoje?
            </p>
            <p className="text-sm text-violet-200">
              Você ainda não registrou seu humor hoje.
            </p>
          </div>

          <button
            onClick={onRegister}
            className="flex-shrink-0 flex items-center gap-2 bg-white text-violet-700 font-bold px-5 py-3 rounded-2xl hover:bg-violet-50 transition-all shadow-lg shadow-violet-800/30 text-sm ml-4"
          >
            <Plus size={18} />
            Registrar
          </button>
        </div>
      </div>
    </div>
  );
}
