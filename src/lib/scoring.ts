import { questions } from "@/lib/questions";
import type { Answers, Alert, ScoreClassification } from "@/types";

export function calculateScore(answers: Answers): number {
  const scoredQuestions = questions.filter((q) => q.scores !== null);

  const total = scoredQuestions.reduce((sum, question) => {
    const answer = answers[question.id];
    return sum + (answer?.score ?? 0);
  }, 0);

  const maximum = scoredQuestions.length * 4;

  return Math.round((total / maximum) * 100);
}

export function classifyScore(score: number): ScoreClassification {
  if (score <= 25) return "Muito baixo";
  if (score <= 45) return "Baixo";
  if (score <= 65) return "Moderado";
  if (score <= 85) return "Bom";
  return "Muito bom";
}

export function getScoreColor(score: number): string {
  if (score <= 25) return "#ef4444"; // red
  if (score <= 45) return "#f97316"; // orange
  if (score <= 65) return "#eab308"; // yellow
  if (score <= 85) return "#22c55e"; // green
  return "#10b981"; // emerald
}

export function getScoreColorClass(score: number): string {
  if (score <= 25) return "text-red-500";
  if (score <= 45) return "text-orange-500";
  if (score <= 65) return "text-yellow-500";
  if (score <= 85) return "text-green-500";
  return "text-emerald-500";
}

export function getScoreBgClass(score: number): string {
  if (score <= 25)
    return "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800";
  if (score <= 45)
    return "bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/30 dark:text-orange-400 dark:border-orange-800";
  if (score <= 65)
    return "bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:border-yellow-800";
  if (score <= 85)
    return "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800";
  return "bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800";
}

export function generateAlerts(answers: Answers): Alert[] {
  const alerts: Alert[] = [];

  const mood = answers.mood?.selected;
  const energy = answers.energy?.selected;
  const thoughts = answers.thoughts?.selected;
  const risk = answers.risk?.selected;

  if (mood === 5 || (energy !== undefined && energy >= 4) || (thoughts !== undefined && thoughts >= 4)) {
    alerts.push({
      type: "warning",
      message:
        "Foram identificados sinais de humor elevado, energia alta ou pensamentos acelerados. Observe se representam uma mudança em relação ao seu padrão habitual.",
    });
  }

  if (mood !== undefined && mood <= 2 && energy !== undefined && energy <= 2) {
    alerts.push({
      type: "warning",
      message: "Humor e energia estão baixos simultaneamente.",
    });
  }

  if (risk === 2 || risk === 3) {
    alerts.push({
      type: "danger",
      message:
        "Você relatou pensamentos de autoagressão ou de não querer viver. Procure apoio profissional. Se houver intenção ou risco de agir, procure atendimento de emergência imediatamente.",
    });
  }

  return alerts;
}

export const SCORE_EMOJI: Record<ScoreClassification, string> = {
  "Muito baixo": "😔",
  Baixo: "😕",
  Moderado: "😐",
  Bom: "🙂",
  "Muito bom": "😄",
};
