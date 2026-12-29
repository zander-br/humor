"use client";

import { useState, useCallback } from "react";
import { X, ChevronRight, ChevronLeft, CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { questions, QUESTION_ICONS } from "@/lib/questions";
import {
  calculateScore,
  classifyScore,
  generateAlerts,
  getScoreColor,
  SCORE_EMOJI,
} from "@/lib/scoring";
import type { Answers, MoodEntry } from "@/types";

interface RegisterMoodModalProps {
  existingEntry?: MoodEntry | null;
  onClose: () => void;
  onSuccess: () => void;
}

type Step = "quiz" | "summary";

export function RegisterMoodModal({
  existingEntry,
  onClose,
  onSuccess,
}: RegisterMoodModalProps) {
  const [step, setStep] = useState<Step>("quiz");
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Partial<Answers>>(
    existingEntry?.answers ?? {}
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [transitioning, setTransitioning] = useState(false);

  const question = questions[currentQuestion];
  const totalQuestions = questions.length;
  const progress = ((currentQuestion) / totalQuestions) * 100;
  const selectedAnswer = answers[question.id];

  const handleSelectOption = useCallback(
    (optionIndex: number) => {
      const q = questions[currentQuestion];
      const newAnswers: Partial<Answers> = {
        ...answers,
        [q.id]: {
          answer: q.options[optionIndex],
          score: q.scores ? q.scores[optionIndex] : null,
          selected: optionIndex + 1, // 1-based
        },
      };
      setAnswers(newAnswers);
      setTransitioning(true);

      // Auto-advance after a brief delay
      if (currentQuestion < totalQuestions - 1) {
        setTimeout(() => {
          setCurrentQuestion((c) => c + 1);
          // Reativa pointer-events após o navegador limpar o hover do toque anterior
          setTimeout(() => setTransitioning(false), 80);
        }, 280);
      } else {
        // Last question — go to summary
        setTimeout(() => {
          setTransitioning(false);
          setStep("summary");
        }, 280);
      }
    },
    [answers, currentQuestion, totalQuestions]
  );

  const handleBack = useCallback(() => {
    if (currentQuestion > 0) {
      setCurrentQuestion((c) => c - 1);
    }
  }, [currentQuestion]);

  const handleSave = async () => {
    setSaving(true);
    setError(null);

    const finalAnswers = answers as Answers;
    const score = calculateScore(finalAnswers);

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setError("Usuário não autenticado.");
      setSaving(false);
      return;
    }

    const today = new Date().toLocaleDateString("sv-SE"); // YYYY-MM-DD in local time

    if (existingEntry) {
      const { error: updateError } = await supabase
        .from("mood_entries")
        .update({ answers: finalAnswers, score, updated_at: new Date().toISOString() })
        .eq("id", existingEntry.id);

      if (updateError) {
        setError("Erro ao atualizar o registro. Tente novamente.");
        setSaving(false);
        return;
      }
    } else {
      const { error: insertError } = await supabase
        .from("mood_entries")
        .insert({
          user_id: user.id,
          date: today,
          answers: finalAnswers,
          score,
        });

      if (insertError) {
        setError("Erro ao salvar o registro. Tente novamente.");
        setSaving(false);
        return;
      }
    }

    setSaving(false);
    onSuccess();
  };

  // Summary screen
  if (step === "summary") {
    const finalAnswers = answers as Answers;
    const score = calculateScore(finalAnswers);
    const classification = classifyScore(score);
    const alerts = generateAlerts(finalAnswers);
    const scoreColor = getScoreColor(score);
    const emoji = SCORE_EMOJI[classification];

    return (
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 modal-backdrop">
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

        <div className="relative bg-white dark:bg-slate-900 w-full sm:max-w-lg sm:rounded-3xl rounded-t-3xl max-h-[92vh] flex flex-col shadow-2xl modal-content overflow-hidden">
          {/* Header */}
          <div className="relative p-6 pb-4 text-center border-b border-gray-100 dark:border-slate-700">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X size={18} className="text-gray-500 dark:text-gray-400" />
            </button>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">
              {existingEntry ? "Editar registro" : "Resumo do dia"}
            </h2>
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            {/* Score circle */}
            <div className="flex flex-col items-center mb-6">
              <div
                className="w-28 h-28 rounded-full flex flex-col items-center justify-center mb-3 shadow-lg"
                style={{
                  background: `linear-gradient(135deg, ${scoreColor}30, ${scoreColor}15)`,
                  border: `3px solid ${scoreColor}`,
                }}
              >
                <span className="text-3xl">{emoji}</span>
                <span
                  className="text-2xl font-bold leading-tight"
                  style={{ color: scoreColor }}
                >
                  {score}
                </span>
                <span className="text-xs text-gray-500 dark:text-gray-400">de 100</span>
              </div>
              <span
                className="text-lg font-bold"
                style={{ color: scoreColor }}
              >
                {classification}
              </span>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Score do seu dia
              </p>
            </div>

            {/* Alerts */}
            {alerts.length > 0 && (
              <div className="mb-5 space-y-3">
                {alerts.map((alert, i) => (
                  <div
                    key={i}
                    className={`p-4 rounded-2xl text-sm leading-relaxed ${
                      alert.type === "danger"
                        ? "bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400"
                        : "bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-400"
                    }`}
                  >
                    <strong className="block mb-1">
                      {alert.type === "danger" ? "⚠️ Importante" : "📋 Atenção"}
                    </strong>
                    {alert.message}
                  </div>
                ))}
              </div>
            )}

            {/* Answers summary */}
            <div className="space-y-2.5">
              {questions.map((q) => {
                const answer = finalAnswers[q.id];
                if (!answer) return null;
                return (
                  <div
                    key={q.id}
                    className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-slate-800 rounded-xl"
                  >
                    <span className="text-lg">{QUESTION_ICONS[q.id]}</span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-gray-500 dark:text-gray-400 leading-tight">{q.title}</p>
                      <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                        {answer.answer}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="mt-5 text-xs text-gray-400 dark:text-slate-500 text-center leading-relaxed">
              Este resultado não é um diagnóstico médico.
            </p>
          </div>

          {/* Footer */}
          {error && (
            <div className="px-6 pb-2">
              <p className="text-sm text-red-600 dark:text-red-400 text-center bg-red-50 dark:bg-red-900/20 p-3 rounded-xl">
                {error}
              </p>
            </div>
          )}
          <div className="p-4 border-t border-gray-100 dark:border-slate-700 flex gap-3">
            <button
              onClick={() => {
                setStep("quiz");
                setCurrentQuestion(totalQuestions - 1);
              }}
              className="flex-1 py-3 rounded-2xl border border-gray-200 dark:border-slate-700 text-gray-600 dark:text-gray-300 font-semibold hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors text-sm"
            >
              ← Rever
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex-2 flex-grow-[2] py-3 rounded-2xl bg-gradient-to-r from-violet-600 to-purple-600 text-white font-semibold hover:opacity-90 transition-opacity text-sm shadow-lg shadow-violet-200 dark:shadow-violet-900/30 disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {saving ? (
                <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              ) : (
                <CheckCircle2 size={16} />
              )}
              {saving
                ? "Salvando..."
                : existingEntry
                ? "Salvar alterações"
                : "Salvar registro"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Quiz screen
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 modal-backdrop">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white dark:bg-slate-900 w-full sm:max-w-lg sm:rounded-3xl rounded-t-3xl max-h-[92vh] flex flex-col shadow-2xl modal-content overflow-hidden">
        {/* Progress bar */}
        <div className="h-1.5 bg-gray-100 dark:bg-slate-800">
          <div
            className="h-full bg-gradient-to-r from-violet-500 to-purple-600 transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Header */}
        <div className="relative flex items-center px-5 py-4">
          <button
            onClick={handleBack}
            disabled={currentQuestion === 0}
            className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-30"
          >
            <ChevronLeft size={20} className="text-gray-600 dark:text-gray-300" />
          </button>

          <div className="flex-1 text-center">
            <span className="text-sm font-semibold text-violet-600 dark:text-violet-400">
              {currentQuestion + 1}
            </span>
            <span className="text-sm text-gray-400 dark:text-slate-500"> / {totalQuestions}</span>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X size={20} className="text-gray-500 dark:text-gray-400" />
          </button>
        </div>

        {/* Question */}
        <div className="flex-1 overflow-y-auto px-5 pb-6">
          <div className="mb-6">
            <div className="text-4xl mb-3">{QUESTION_ICONS[question.id]}</div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white leading-snug">
              {question.title}
            </h2>
            {question.id === "risk" && (
              <p className="text-xs text-gray-400 dark:text-slate-500 mt-1">
                Sua resposta é privada e não será compartilhada.
              </p>
            )}
          </div>

          {/* Options */}
          <div className={`space-y-2.5 ${transitioning ? "pointer-events-none" : ""}`}>
            {question.options.map((option, index) => {
              const isSelected =
                selectedAnswer?.selected === index + 1;
              return (
                <button
                  key={`${currentQuestion}-${index}`}
                  onClick={() => handleSelectOption(index)}
                  className={`w-full text-left px-5 py-4 rounded-2xl border-2 transition-all duration-150 group ${
                    isSelected
                      ? "border-violet-500 bg-violet-50 dark:bg-violet-900/30 shadow-md shadow-violet-100 dark:shadow-violet-900/20"
                      : "border-gray-200 dark:border-slate-700 hover:border-violet-300 dark:hover:border-violet-500 hover:bg-violet-50/50 dark:hover:bg-violet-900/20 bg-white dark:bg-slate-800"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors ${
                        isSelected
                          ? "border-violet-500 bg-violet-500"
                          : "border-gray-300 dark:border-slate-600 group-hover:border-violet-300 dark:group-hover:border-violet-500"
                      }`}
                    >
                      {isSelected && (
                        <div className="w-2 h-2 rounded-full bg-white" />
                      )}
                    </div>
                    <span
                      className={`font-medium text-sm leading-tight ${
                        isSelected
                          ? "text-violet-800 dark:text-violet-300"
                          : "text-gray-700 dark:text-gray-300"
                      }`}
                    >
                      {option}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer nav */}
        <div className="p-4 border-t border-gray-100 dark:border-slate-700 flex gap-3">
          <button
            onClick={handleBack}
            disabled={currentQuestion === 0}
            className="flex-1 py-3 rounded-2xl border border-gray-200 dark:border-slate-700 text-gray-600 dark:text-gray-300 font-semibold hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors text-sm flex items-center justify-center gap-1 disabled:opacity-30"
          >
            <ChevronLeft size={16} />
            Anterior
          </button>
          <button
            onClick={() => {
              if (selectedAnswer) {
                if (currentQuestion < totalQuestions - 1) {
                  setCurrentQuestion((c) => c + 1);
                } else {
                  setStep("summary");
                }
              }
            }}
            disabled={!selectedAnswer}
            className="flex-2 flex-grow-[2] py-3 rounded-2xl bg-gradient-to-r from-violet-600 to-purple-600 text-white font-semibold hover:opacity-90 transition-opacity text-sm flex items-center justify-center gap-1 disabled:opacity-40 shadow-sm shadow-violet-200 dark:shadow-violet-900/30"
          >
            {currentQuestion === totalQuestions - 1 ? (
              <>
                Ver resultado
                <CheckCircle2 size={15} />
              </>
            ) : (
              <>
                Próxima
                <ChevronRight size={16} />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
