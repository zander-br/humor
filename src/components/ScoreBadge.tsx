import { classifyScore, getScoreBgClass, SCORE_EMOJI } from "@/lib/scoring";

interface ScoreBadgeProps {
  score: number;
  size?: "sm" | "md" | "lg";
  showEmoji?: boolean;
}

export function ScoreBadge({
  score,
  size = "md",
  showEmoji = true,
}: ScoreBadgeProps) {
  const classification = classifyScore(score);
  const bgClass = getScoreBgClass(score);
  const emoji = SCORE_EMOJI[classification];

  const sizeClasses = {
    sm: "text-xs px-2 py-0.5",
    md: "text-sm px-3 py-1",
    lg: "text-base px-4 py-1.5",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-semibold rounded-full border ${bgClass} ${sizeClasses[size]}`}
    >
      {showEmoji && <span>{emoji}</span>}
      {classification}
    </span>
  );
}
