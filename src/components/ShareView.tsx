"use client";

import { useState, useCallback } from "react";
import { MoodChart } from "@/components/MoodChart";
import { StatsRow } from "@/components/StatsRow";
import { DayDetailModal } from "@/components/DayDetailModal";
import { ThemeToggle } from "@/components/ThemeToggle";
import { getScoreColor, classifyScore } from "@/lib/scoring";
import type { MoodEntry } from "@/types";

interface ShareViewProps {
  userName: string | null;
  entries: MoodEntry[];
}

export function ShareView({ userName, entries }: ShareViewProps) {
  const [selectedEntry, setSelectedEntry] = useState<MoodEntry | null>(null);

  const handleSelectEntry = useCallback((entry: MoodEntry) => {
    setSelectedEntry(entry);
  }, []);

  const displayName = userName ?? "Usuário";

  const dateRange =
    entries.length > 0
      ? (() => {
          const sorted = [...entries].sort((a, b) =>
            a.date.localeCompare(b.date)
          );
          const first = new Date(sorted[0].date + "T00:00:00").toLocaleDateString(
            "pt-BR",
            { day: "numeric", month: "short" }
          );
          const last = new Date(
            sorted[sorted.length - 1].date + "T00:00:00"
          ).toLocaleDateString("pt-BR", { day: "numeric", month: "short", year: "numeric" });
          return `${first} – ${last}`;
        })()
      : null;

  return (
    <>
      {/* Header somente leitura */}
      <header className="sticky top-0 z-30 bg-white/70 dark:bg-slate-900/80 backdrop-blur-xl border-b border-white/80 dark:border-slate-700/50 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl flex items-center justify-center shadow-md shadow-violet-100 dark:shadow-violet-900/30">
              <span className="text-lg">🧠</span>
            </div>
            <span className="font-bold text-gray-900 dark:text-white text-lg tracking-tight">
              Humor
            </span>
          </div>

          {/* Badges */}
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-900/30 border border-violet-200 dark:border-violet-700 px-3 py-1.5 rounded-full font-medium">
              👁 Visualização compartilhada
            </span>
            <span className="sm:hidden text-xs text-gray-400 dark:text-slate-500 bg-gray-100 dark:bg-slate-800 px-2.5 py-1.5 rounded-full font-medium">
              👁 Leitura
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        {/* Card do paciente / identificação */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-700 p-5 sm:p-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-gradient-to-br from-violet-400 to-purple-500 rounded-2xl flex items-center justify-center text-white text-2xl font-bold shadow-sm flex-shrink-0">
              {displayName[0].toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-violet-600 dark:text-violet-400 uppercase tracking-wider mb-0.5">
                Registros de humor compartilhados
              </p>
              <p className="text-xl font-bold text-gray-900 dark:text-white truncate">
                {displayName}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                {entries.length === 0
                  ? "Nenhum registro nos últimos 90 dias"
                  : `${entries.length} ${entries.length === 1 ? "registro" : "registros"} nos últimos 90 dias`}
                {dateRange && (
                  <span className="text-gray-400 dark:text-slate-500">
                    {" "}· {dateRange}
                  </span>
                )}
              </p>
            </div>
          </div>

          {/* Aviso de uso clínico */}
          <div className="mt-4 flex gap-2.5 p-3.5 bg-violet-50 dark:bg-violet-900/20 rounded-2xl border border-violet-100 dark:border-violet-800/50">
            <span className="text-violet-500 text-base flex-shrink-0 mt-0.5">🔒</span>
            <p className="text-xs text-violet-700 dark:text-violet-300 leading-relaxed">
              Estas informações foram compartilhadas voluntariamente para fins de acompanhamento clínico.
              Os dados são confidenciais e não devem ser repassados a terceiros sem autorização.
            </p>
          </div>
        </div>

        {/* Estatísticas */}
        <StatsRow entries={entries} />

        {/* Gráfico */}
        <MoodChart entries={entries} onSelectEntry={handleSelectEntry} />

        {/* Histórico completo */}
        {entries.length > 0 && (
          <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-700 p-5 sm:p-6">
            <h2 className="text-base font-bold text-gray-900 dark:text-white mb-4">
              Histórico de Registros
            </h2>
            <div className="space-y-2.5">
              {[...entries]
                .sort((a, b) => b.date.localeCompare(a.date))
                .map((entry) => {
                  const dateLabel = new Date(
                    entry.date + "T00:00:00"
                  ).toLocaleDateString("pt-BR", {
                    weekday: "short",
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  });

                  const scoreColor = getScoreColor(entry.score);

                  return (
                    <button
                      key={entry.id}
                      onClick={() => handleSelectEntry(entry)}
                      className="w-full flex items-center gap-4 p-3.5 rounded-2xl hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors text-left group"
                    >
                      {/* Score ring */}
                      <div
                        className="w-11 h-11 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 border-2"
                        style={{
                          borderColor: scoreColor,
                          color: scoreColor,
                          backgroundColor: `${scoreColor}18`,
                        }}
                      >
                        {entry.score}
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-800 dark:text-gray-100 capitalize">
                          {dateLabel}
                        </p>
                        <p
                          className="text-xs font-medium mt-0.5"
                          style={{ color: scoreColor }}
                        >
                          {classifyScore(entry.score)}
                        </p>
                      </div>

                      <div className="text-xs text-gray-400 dark:text-slate-500 group-hover:text-gray-600 dark:group-hover:text-slate-400 transition-colors font-medium">
                        Ver detalhes →
                      </div>
                    </button>
                  );
                })}
            </div>
          </div>
        )}

        {entries.length === 0 && (
          <div className="text-center py-12">
            <div className="text-5xl mb-3">📭</div>
            <p className="text-gray-500 dark:text-gray-400 font-medium">
              Nenhum registro encontrado
            </p>
            <p className="text-gray-400 dark:text-slate-500 text-sm mt-1">
              Não há registros de humor nos últimos 90 dias.
            </p>
          </div>
        )}

        {/* Footer clínico */}
        <div className="text-center pb-4 space-y-1">
          <p className="text-xs text-gray-400 dark:text-slate-500 leading-relaxed px-4">
            Este relatório não substitui avaliação clínica presencial. Em caso de crise, ligue para o CVV: <strong>188</strong>.
          </p>
          <p className="text-xs text-gray-300 dark:text-slate-600">
            Gerado pelo app Humor · somente leitura
          </p>
        </div>
      </main>

      {/* Modal de detalhes do dia (somente leitura — sem botão de editar) */}
      {selectedEntry && (
        <DayDetailModal
          entry={selectedEntry}
          onClose={() => setSelectedEntry(null)}
          isToday={false}
        />
      )}
    </>
  );
}
