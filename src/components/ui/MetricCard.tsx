import { cn } from "@/lib/utils";

interface MetricCardProps {
  label: string;
  value: string;
  change?: string;
  changeType?: "positive" | "negative" | "neutral";
  className?: string;
}

export default function MetricCard({ label, value, change, changeType = "neutral", className }: MetricCardProps) {
  return (
    <div className={cn("metric-card", className)}>
      <div className="metric-label">{label}</div>
      <div className="flex items-baseline gap-1.5">
        <div className="metric-value">{value}</div>
        {change && (
          <span
            className={cn(
              "text-[11px] font-medium",
              changeType === "positive" && "text-success",
              changeType === "negative" && "text-danger",
              changeType === "neutral" && "text-text-muted"
            )}
          >
            {change}
          </span>
        )}
      </div>
    </div>
  );
}
