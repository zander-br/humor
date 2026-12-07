"use client";

import { TrendingUp, TrendingDown, Minus, Calendar, BarChart2 } from "lucide-react";
import { classifyScore, getScoreColor } from "@/lib/scoring";
import type { MoodEntry } from "@/types";

interface StatsRowProps {
  entries: MoodEntry[];
}

function average(nums: number[]): number {
  if (nums.length === 0) return 0;
  return Math.round(nums.reduce((a, b) => a + b, 0) / nums.length);
}

export function StatsRow({ entries }: StatsRowProps) {
  if (entries.length === 0) return null;

  const scores = entries.map((e) => e.score);
  const avg = average(scores);
  const max = Math.max(...scores);
  const streak = calcStreak(entries);

  // Trend: compare last 7 vs previous 7
  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date));
  const last7 = sorted.slice(-7).map((e) => e.score);
  const prev7 = sorted.slice(-14, -7).map((e) => e.score);
  const last7Avg = average(last7);
  const prev7Avg = average(prev7);
  const trend = prev7.length === 0 ? null : last7Avg - prev7Avg;

  const avgColor = getScoreColor(avg);
  const avgClass = classifyScore(avg);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {/* Average */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-gray-100 dark:border-slate-700 shadow-sm">
        <div className="flex items-center gap-2 mb-1">
          <BarChart2 size={14} className="text-gray-400 dark:text-slate-500" />
          <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">Média geral</span>
        </div>
        <p
          className="text-2xl font-bold"
          style={{ color: avgColor }}
        >
          {avg}
        </p>
        <p className="text-xs font-medium mt-0.5" style={{ color: avgColor }}>
          {avgClass}
        </p>
      </div>

      {/* Trend */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-gray-100 dark:border-slate-700 shadow-sm">
        <div className="flex items-center gap-2 mb-1">
          {trend === null || trend === 0 ? (
            <Minus size={14} className="text-gray-400 dark:text-slate-500" />
          ) : trend > 0 ? (
            <TrendingUp size={14} className="text-green-500" />
          ) : (
            <TrendingDown size={14} className="text-red-500" />
          )}
          <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">Tendência</span>
        </div>
        {trend === null ? (
          <p className="text-sm text-gray-400 dark:text-slate-500 font-medium mt-1">
            Poucos dados
          </p>
        ) : (
          <>
            <p
              className={`text-2xl font-bold ${
                trend > 0
                  ? "text-green-500"
                  : trend < 0
                  ? "text-red-500"
                  : "text-gray-500 dark:text-slate-400"
              }`}
            >
              {trend > 0 ? "+" : ""}
              {trend}
            </p>
            <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5">vs. semana anterior</p>
          </>
        )}
      </div>

      {/* Best day */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-gray-100 dark:border-slate-700 shadow-sm">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs">🏆</span>
          <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">Melhor dia</span>
        </div>
        <p
          className="text-2xl font-bold"
          style={{ color: getScoreColor(max) }}
        >
          {max}
        </p>
        <p className="text-xs font-medium mt-0.5" style={{ color: getScoreColor(max) }}>
          {classifyScore(max)}
        </p>
      </div>

      {/* Streak */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-gray-100 dark:border-slate-700 shadow-sm">
        <div className="flex items-center gap-2 mb-1">
          <Calendar size={14} className="text-gray-400 dark:text-slate-500" />
          <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">Sequência</span>
        </div>
        <p className="text-2xl font-bold text-violet-600 dark:text-violet-400">{streak}</p>
        <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5">
          {streak === 1 ? "dia seguido" : "dias seguidos"}
        </p>
      </div>
    </div>
  );
}

function calcStreak(entries: MoodEntry[]): number {
  if (entries.length === 0) return 0;

  const sorted = [...entries]
    .sort((a, b) => b.date.localeCompare(a.date));

  const today = new Date().toLocaleDateString("sv-SE");
  const yesterday = new Date(Date.now() - 86400000).toLocaleDateString("sv-SE");

  // Streak must start today or yesterday
  if (sorted[0].date !== today && sorted[0].date !== yesterday) {
    return 0;
  }

  let streak = 1;
  for (let i = 1; i < sorted.length; i++) {
    const current = new Date(sorted[i].date);
    const prev = new Date(sorted[i - 1].date);
    const diff = (prev.getTime() - current.getTime()) / 86400000;
    if (Math.abs(diff - 1) < 0.1) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}
