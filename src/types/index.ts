export interface Question {
  id: string;
  title: string;
  options: string[];
  scores: number[] | null;
}

export interface Answer {
  answer: string;
  score: number | null;
  selected: number; // 1-based index
}

export type Answers = Record<string, Answer>;

export interface MoodEntry {
  id: string;
  user_id: string;
  date: string; // YYYY-MM-DD
  answers: Answers;
  score: number;
  created_at: string;
  updated_at: string;
}

export type ScoreClassification =
  | "Muito baixo"
  | "Baixo"
  | "Moderado"
  | "Bom"
  | "Muito bom";

export interface Alert {
  type: "warning" | "danger" | "info";
  message: string;
}

export interface ChartDataPoint {
  date: string;
  displayDate: string;
  score: number;
  classification: ScoreClassification;
  entry: MoodEntry;
}
