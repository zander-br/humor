"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { Header } from "@/components/Header";
import { TodayStatus } from "@/components/TodayStatus";
import { MoodChart } from "@/components/MoodChart";
import { StatsRow } from "@/components/StatsRow";
import { RegisterMoodModal } from "@/components/RegisterMoodModal";
import { DayDetailModal } from "@/components/DayDetailModal";
import { getScoreColor, classifyScore } from "@/lib/scoring";
import type { MoodEntry } from "@/types";

interface DashboardProps {
  user: User;
  entries: MoodEntry[];
  todayEntry: MoodEntry | null;
}

export function Dashboard({ user, entries, todayEntry }: DashboardProps) {
  const router = useRouter();
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<MoodEntry | null>(null);
  const [editingEntry, setEditingEntry] = useState<MoodEntry | null>(null);

  const handleSuccess = useCallback(() => {
    setShowRegisterModal(false);
    setEditingEntry(null);
    router.refresh();
  }, [router]);

  const handleOpenRegister = useCallback(() => {
    if (todayEntry) {
      // Show today's entry for viewing
      setSelectedEntry(todayEntry);
    } else {
      setShowRegisterModal(true);
    }
  }, [todayEntry]);

  const handleDirectEdit = useCallback(() => {
    if (todayEntry) {
      setSelectedEntry(null);
      setEditingEntry(todayEntry);
      setShowRegisterModal(true);
    } else {
      setShowRegisterModal(true);
    }
  }, [todayEntry]);

  const handleEditFromDetail = useCallback(() => {
    setSelectedEntry(null);
    setEditingEntry(todayEntry);
    setShowRegisterModal(true);
  }, [todayEntry]);

  const handleSelectChartEntry = useCallback((entry: MoodEntry) => {
    const isToday =
      entry.date === new Date().toLocaleDateString("sv-SE");
    setSelectedEntry(entry);
    if (isToday) {
      setEditingEntry(entry);
    } else {
      setEditingEntry(null);
    }
  }, []);

  return (
    <>
      <Header user={user} />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        {/* Today's status */}
        <TodayStatus
          todayEntry={todayEntry}
          onRegister={handleOpenRegister}
          onViewToday={() => {
            if (todayEntry) setSelectedEntry(todayEntry);
          }}
          onEditToday={handleDirectEdit}
        />

        {/* Stats */}
        <StatsRow entries={entries} />

        {/* Chart */}
        <MoodChart
          entries={entries}
          onSelectEntry={handleSelectChartEntry}
        />

        {/* Recent entries */}
        {entries.length > 0 && (
          <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-700 p-5 sm:p-6">
            <h2 className="text-base font-bold text-gray-900 dark:text-white mb-4">
              Histórico de Registros
            </h2>
            <div className="space-y-2.5">
              {[...entries]
                .sort((a, b) => b.date.localeCompare(a.date))
                .slice(0, 10)
                .map((entry) => {
                  const isToday =
                    entry.date === new Date().toLocaleDateString("sv-SE");
                  const dateLabel = isToday
                    ? "Hoje"
                    : new Date(entry.date + "T00:00:00").toLocaleDateString(
                        "pt-BR",
                        {
                          weekday: "short",
                          day: "numeric",
                          month: "short",
                        }
                      );

                  const scoreColor = getScoreColor(entry.score);

                  return (
                    <button
                      key={entry.id}
                      onClick={() => handleSelectChartEntry(entry)}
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

                      <div className="text-gray-300 dark:text-slate-600 group-hover:text-gray-400 dark:group-hover:text-slate-500 transition-colors">
                        →
                      </div>
                    </button>
                  );
                })}
            </div>
          </div>
        )}

        {/* Empty state hint */}
        {entries.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-400 dark:text-slate-500 text-sm">
              Faça seu primeiro check-in para começar a acompanhar sua evolução 🌱
            </p>
          </div>
        )}
      </main>

      {/* Floating action button (mobile) */}
      <div className="fixed bottom-6 right-6 z-20 sm:hidden">
        <button
          onClick={handleOpenRegister}
          className="w-14 h-14 rounded-full bg-gradient-to-br from-violet-600 to-purple-700 text-white shadow-xl shadow-violet-300/50 flex items-center justify-center hover:scale-105 active:scale-95 transition-transform"
        >
          <span className="text-2xl">{todayEntry ? "👁" : "+"}</span>
        </button>
      </div>

      {/* Modals */}
      {showRegisterModal && (
        <RegisterMoodModal
          existingEntry={editingEntry}
          onClose={() => {
            setShowRegisterModal(false);
            setEditingEntry(null);
          }}
          onSuccess={handleSuccess}
        />
      )}

      {selectedEntry && !showRegisterModal && (
        <DayDetailModal
          entry={selectedEntry}
          onClose={() => setSelectedEntry(null)}
          onEdit={
            selectedEntry.date === new Date().toLocaleDateString("sv-SE")
              ? handleEditFromDetail
              : undefined
          }
          isToday={selectedEntry.date === new Date().toLocaleDateString("sv-SE")}
        />
      )}
    </>
  );
}

