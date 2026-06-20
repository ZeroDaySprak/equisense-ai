"use client";

import { useState, useEffect } from "react";
import { TrendingUp, TrendingDown, Minus, AlertTriangle, Zap } from "lucide-react";
import ConfidenceRing from "@/components/ui/ConfidenceRing";
import RecommendationBadge from "@/components/ui/RecommendationBadge";
import ScoreBar from "@/components/ui/ScoreBar";
import { formatPrice, formatPercent } from "@/lib/utils";
import type { InvestmentThesis } from "@/types";

interface ThesisTabProps {
  ticker: string;
}

export default function ThesisTab({ ticker }: ThesisTabProps) {
  const [thesis, setThesis] = useState<InvestmentThesis | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetch("/api/thesis", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ticker }),
    })
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.error || "Failed to generate thesis");
        return data;
      })
      .then((d) => setThesis(d.thesis))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [ticker]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-cherry-700 border-t-transparent" />
        <p className="mt-3 text-sm text-text-muted">
          Generating AI investment thesis for {ticker}...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card flex flex-col items-center gap-2 p-10 text-center">
        <AlertTriangle className="h-6 w-6 text-danger" />
        <p className="text-sm font-medium text-text-primary">Failed to generate thesis</p>
        <p className="text-xs text-danger">{error}</p>
        <p className="text-xs text-text-muted">
          Ensure your <code className="text-hibiscus-300">ANTHROPIC_API_KEY</code> is configured correctly.
        </p>
      </div>
    );
  }

  if (!thesis) return null;

  const bullUpside = ((thesis.bullTarget - thesis.currentPrice) / thesis.currentPrice) * 100;
  const baseUpside = ((thesis.baseTarget - thesis.currentPrice) / thesis.currentPrice) * 100;
  const bearDownside = ((thesis.bearTarget - thesis.currentPrice) / thesis.currentPrice) * 100;

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header summary card */}
      <div className="card grid grid-cols-1 gap-4 p-5 lg:grid-cols-[1fr_auto]">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <RecommendationBadge recommendation={thesis.recommendation} size="md" />
            <span className="text-xs text-text-muted">{thesis.companyName}</span>
            <span className="text-xs text-text-faint">{thesis.ticker}</span>
          </div>
          <p className="text-sm font-medium text-text-secondary">Summary</p>
          <p className="mt-1 text-sm leading-relaxed text-text-primary">{thesis.summary}</p>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <PriceBox label="Current Price" value={formatPrice(thesis.currentPrice)} />
            <PriceBox label="Bull Target" value={formatPrice(thesis.bullTarget)} accent="success" />
            <PriceBox label="Base Target" value={formatPrice(thesis.baseTarget)} accent="hibiscus" />
            <PriceBox label="Bear Target" value={formatPrice(thesis.bearTarget)} accent="danger" />
          </div>
        </div>

        <div className="flex items-center justify-center">
          <ConfidenceRing score={thesis.confidenceScore} size={110} />
        </div>
      </div>

      {/* Score bars */}
      <div className="card grid grid-cols-2 gap-4 p-4 sm:grid-cols-4">
        <ScoreBar label="Quality" score={thesis.qualityScore} />
        <ScoreBar label="Valuation" score={thesis.valuationScore} />
        <ScoreBar label="Growth" score={thesis.growthScore} />
        <ScoreBar label="Momentum" score={thesis.momentumScore} />
      </div>

      {/* Bull Case */}
      <CaseCard
        icon={<TrendingUp className="h-4 w-4" />}
        title={`Bull Case — ${thesis.bullCase.title}`}
        accent="success"
        priceTarget={thesis.bullTarget}
        changeLabel={`+${bullUpside.toFixed(0)}% upside`}
        points={thesis.bullCase.points}
      />

      {/* Base Case */}
      <CaseCard
        icon={<Minus className="h-4 w-4" />}
        title={`Base Case — ${thesis.baseCase.title}`}
        accent="hibiscus"
        priceTarget={thesis.baseTarget}
        changeLabel={`${baseUpside >= 0 ? "+" : ""}${baseUpside.toFixed(0)}% upside`}
        points={thesis.baseCase.points}
      />

      {/* Bear Case */}
      <CaseCard
        icon={<TrendingDown className="h-4 w-4" />}
        title={`Bear Case — ${thesis.bearCase.title}`}
        accent="danger"
        priceTarget={thesis.bearTarget}
        changeLabel={`${bearDownside.toFixed(0)}% downside`}
        points={thesis.bearCase.points}
      />

      {/* Risks & Catalysts */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="card p-4">
          <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-danger">
            <AlertTriangle className="h-3.5 w-3.5" /> Key Risks
          </p>
          <ul className="space-y-1.5">
            {thesis.keyRisks.map((r, i) => (
              <li key={i} className="flex gap-2 text-xs text-text-secondary">
                <span className="text-danger">•</span> {r}
              </li>
            ))}
          </ul>
        </div>
        <div className="card p-4">
          <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-success">
            <Zap className="h-3.5 w-3.5" /> Key Catalysts
          </p>
          <ul className="space-y-1.5">
            {thesis.keyCatalysts.map((c, i) => (
              <li key={i} className="flex gap-2 text-xs text-text-secondary">
                <span className="text-success">•</span> {c}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Recommendation footer */}
      <div className="card flex flex-col items-center gap-3 p-5 text-center sm:flex-row sm:justify-between sm:text-left">
        <div>
          <p className="text-xs text-text-muted">Initiate coverage with</p>
          <p className="text-lg font-bold text-text-primary">
            {thesis.recommendation} · 12-month price target {formatPrice(thesis.baseTarget)}
          </p>
        </div>
        <RecommendationBadge
          recommendation={thesis.recommendation}
          score={thesis.confidenceScore}
          size="lg"
        />
      </div>

      {/* Tags */}
      {thesis.tags?.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {thesis.tags.map((t) => (
            <span key={t} className="badge-cherry">
              {t}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function PriceBox({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: "success" | "hibiscus" | "danger";
}) {
  const colorClass =
    accent === "success"
      ? "text-success"
      : accent === "danger"
      ? "text-danger"
      : accent === "hibiscus"
      ? "text-hibiscus-300"
      : "text-text-primary";
  return (
    <div>
      <p className="text-[11px] text-text-muted">{label}</p>
      <p className={`text-base font-bold ${colorClass}`}>{value}</p>
    </div>
  );
}

function CaseCard({
  icon,
  title,
  accent,
  priceTarget,
  changeLabel,
  points,
}: {
  icon: React.ReactNode;
  title: string;
  accent: "success" | "hibiscus" | "danger";
  priceTarget: number;
  changeLabel: string;
  points: string[];
}) {
  const borderClass =
    accent === "success"
      ? "border-success/30"
      : accent === "danger"
      ? "border-danger/30"
      : "border-hibiscus-700/30";
  const bgClass =
    accent === "success"
      ? "bg-success/5"
      : accent === "danger"
      ? "bg-danger/5"
      : "bg-hibiscus-900/10";
  const textClass =
    accent === "success" ? "text-success" : accent === "danger" ? "text-danger" : "text-hibiscus-300";

  return (
    <div className={`rounded-xl border p-4 ${borderClass} ${bgClass}`}>
      <div className="mb-3 flex items-start justify-between">
        <p className={`flex items-center gap-1.5 text-sm font-semibold ${textClass}`}>
          {icon} {title}
        </p>
        <div className="text-right">
          <p className="text-xs text-text-muted">Price Target</p>
          <p className={`text-sm font-bold ${textClass}`}>{formatPrice(priceTarget)}</p>
          <p className={`text-[11px] ${textClass}`}>{changeLabel}</p>
        </div>
      </div>
      <ul className="space-y-1.5">
        {points.map((p, i) => (
          <li key={i} className="flex gap-2 text-xs text-text-secondary">
            <span className={textClass}>›</span> {p}
          </li>
        ))}
      </ul>
    </div>
  );
}
