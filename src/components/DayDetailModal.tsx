"use client";

import { X, AlertTriangle, AlertCircle } from "lucide-react";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import { questions, QUESTION_ICONS } from "@/lib/questions";
import {
  classifyScore,
  generateAlerts,
  getScoreColor,
  SCORE_EMOJI,
} from "@/lib/scoring";
import type { MoodEntry } from "@/types";

interface DayDetailModalProps {
  entry: MoodEntry;
  onClose: () => void;
  onEdit?: () => void;
  isToday?: boolean;
}

export function DayDetailModal({
  entry,
  onClose,
  onEdit,
  isToday = false,
}: DayDetailModalProps) {
  const classification = classifyScore(entry.score);
  const alerts = generateAlerts(entry.answers);
  const scoreColor = getScoreColor(entry.score);
  const emoji = SCORE_EMOJI[classification];

  const formattedDate = format(parseISO(entry.date + "T00:00:00"), "EEEE, d 'de' MMMM 'de' yyyy", {
    locale: ptBR,
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 modal-backdrop"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white dark:bg-slate-900 w-full sm:max-w-lg sm:rounded-3xl rounded-t-3xl max-h-[92vh] flex flex-col shadow-2xl modal-content overflow-hidden">
        {/* Header */}
        <div
          className="relative p-6 pb-4"
          style={{
            background: `linear-gradient(135deg, ${scoreColor}18, ${scoreColor}08)`,
          }}
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
          >
            <X size={18} className="text-gray-500 dark:text-gray-400" />
          </button>

          <div className="flex items-start gap-4">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0 shadow-sm"
              style={{ backgroundColor: `${scoreColor}20` }}
            >
              {emoji}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-0.5 capitalize">
                {isToday ? "Hoje" : formattedDate}
              </p>
              {!isToday && (
                <p className="text-xs text-gray-400 dark:text-gray-500 capitalize">{formattedDate}</p>
              )}
              <div className="flex items-baseline gap-2 mt-1">
                <span
                  className="text-3xl font-bold"
                  style={{ color: scoreColor }}
                >
                  {entry.score}
                </span>
                <span className="text-sm text-gray-400 dark:text-slate-500 font-medium">/100</span>
                <span
                  className="text-sm font-semibold ml-1"
                  style={{ color: scoreColor }}
                >
                  {classification}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 pb-6">
          {/* Alerts */}
          {alerts.length > 0 && (
            <div className="mb-5 space-y-3">
              {alerts.map((alert, i) => (
                <div
                  key={i}
                  className={`flex gap-3 p-4 rounded-2xl ${
                    alert.type === "danger"
                      ? "bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400"
                      : "bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-400"
                  }`}
                >
                  {alert.type === "danger" ? (
                    <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle size={18} className="flex-shrink-0 mt-0.5" />
                  )}
                  <p className="text-sm leading-relaxed">{alert.message}</p>
                </div>
              ))}
            </div>
          )}

          {/* Answers */}
          <div className="space-y-3">
            {questions.map((q) => {
              const answer = entry.answers[q.id];
              if (!answer) return null;

              const icon = QUESTION_ICONS[q.id];

              return (
                <div
                  key={q.id}
                  className="flex items-start gap-3 p-3.5 bg-gray-50 dark:bg-slate-800 rounded-2xl"
                >
                  <span className="text-xl flex-shrink-0 mt-0.5">{icon}</span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-0.5">
                      {q.title}
                    </p>
                    <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                      {answer.answer}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Disclaimer */}
          <p className="mt-5 text-xs text-gray-400 dark:text-slate-500 text-center leading-relaxed px-2">
            Este registro não é um diagnóstico médico. Em caso de crise, ligue para o CVV (188).
          </p>
        </div>

        {/* Footer */}
        {onEdit && (
          <div className="p-4 border-t border-gray-100 dark:border-slate-700 flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 py-3 rounded-2xl border border-gray-200 dark:border-slate-700 text-gray-600 dark:text-gray-300 font-semibold hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors text-sm"
            >
              Fechar
            </button>
            <button
              onClick={onEdit}
              className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-violet-600 to-purple-600 text-white font-semibold hover:opacity-90 transition-opacity text-sm shadow-lg shadow-violet-200 dark:shadow-violet-900/30"
            >
              ✏️ Editar registro
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
