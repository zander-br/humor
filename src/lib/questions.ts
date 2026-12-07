import type { Question } from "@/types";

export const questions: Question[] = [
  {
    id: "mood",
    title: "Como está seu humor hoje?",
    options: [
      "Muito deprimido",
      "Baixo",
      "Neutro",
      "Bom",
      "Muito bom / eufórico",
    ],
    scores: [0, 1, 2, 3, 4],
  },
  {
    id: "energy",
    title: "Como está seu nível de energia?",
    options: ["Muito baixa", "Baixa", "Normal", "Alta", "Muito alta"],
    scores: [0, 1, 4, 2, 0],
  },
  {
    id: "sleep",
    title: "Como foi seu sono?",
    options: ["Muito ruim", "Ruim", "Regular", "Bom", "Muito bom"],
    scores: [0, 1, 2, 3, 4],
  },
  {
    id: "motivation",
    title: "Como está sua motivação?",
    options: ["Nenhuma", "Muito baixa", "Moderada", "Boa", "Muito alta"],
    scores: [0, 1, 2, 3, 4],
  },
  {
    id: "anxiety",
    title: "Qual seu nível de ansiedade?",
    options: ["Nenhuma", "Leve", "Moderada", "Alta", "Muito alta"],
    scores: [4, 3, 2, 1, 0],
  },
  {
    id: "thoughts",
    title: "Como estão seus pensamentos?",
    options: [
      "Muito lentos",
      "Mais lentos que o normal",
      "Normais",
      "Acelerados",
      "Muito acelerados",
    ],
    scores: [0, 1, 4, 1, 0],
  },
  {
    id: "irritability",
    title: "Como está sua irritabilidade?",
    options: ["Nenhuma", "Leve", "Moderada", "Alta", "Muito alta"],
    scores: [4, 3, 2, 1, 0],
  },
  {
    id: "function",
    title: "Quanto conseguiu fazer das suas atividades?",
    options: [
      "Praticamente nada",
      "Muito pouco",
      "Metade",
      "Quase tudo",
      "Tudo e com facilidade",
    ],
    scores: [0, 1, 2, 3, 4],
  },
  {
    id: "day",
    title: "Como foi seu dia de forma geral?",
    options: ["Muito difícil", "Difícil", "Normal", "Bom", "Muito bom"],
    scores: [0, 1, 2, 3, 4],
  },
  {
    id: "risk",
    title:
      "Você teve pensamentos de se machucar ou de não querer mais viver?",
    options: [
      "Não",
      "Sim, mas sem intenção de agir",
      "Sim, com intenção ou risco de agir",
      "Prefiro não responder",
    ],
    scores: null,
  },
];

export const QUESTION_ICONS: Record<string, string> = {
  mood: "😊",
  energy: "⚡",
  sleep: "😴",
  motivation: "🎯",
  anxiety: "🌊",
  thoughts: "💭",
  irritability: "🌡️",
  function: "✅",
  day: "☀️",
  risk: "🛡️",
};
