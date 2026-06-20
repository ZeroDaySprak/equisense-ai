import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn, getRecommendationBadgeClass } from "@/lib/utils";

interface RecommendationBadgeProps {
  recommendation: "BUY" | "HOLD" | "SELL";
  score?: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export default function RecommendationBadge({
  recommendation,
  score,
  size = "md",
  className,
}: RecommendationBadgeProps) {
  const Icon =
    recommendation === "BUY" ? TrendingUp : recommendation === "SELL" ? TrendingDown : Minus;

  const sizeClasses = {
    sm: "text-[10px] px-2 py-0.5 gap-1",
    md: "text-xs px-2.5 py-1 gap-1.5",
    lg: "text-sm px-4 py-1.5 gap-2",
  };

  return (
    <span
      className={cn(
        getRecommendationBadgeClass(recommendation),
        sizeClasses[size],
        "inline-flex items-center font-bold rounded-full",
        className
      )}
    >
      <Icon className={size === "lg" ? "h-4 w-4" : size === "sm" ? "h-2.5 w-2.5" : "h-3 w-3"} />
      {recommendation}
      {score !== undefined && <span className="opacity-70">· {score}/100</span>}
    </span>
  );
}
