import { cn, scoreToColor } from "@/lib/utils";

interface ScoreBarProps {
  label: string;
  score: number;
  className?: string;
}

export default function ScoreBar({ label, score, className }: ScoreBarProps) {
  const barColor =
    score >= 70 ? "bg-success" : score >= 50 ? "bg-warning" : "bg-danger";

  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-center justify-between">
        <span className="text-xs text-text-muted">{label}</span>
        <span className={cn("text-xs font-semibold", scoreToColor(score))}>{score}</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-bg-border">
        <div
          className={cn("h-full rounded-full transition-all duration-700", barColor)}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
}
