"use client";

import { useState, useEffect } from "react";
import { AlertTriangle, CheckCircle2, XCircle, Lightbulb, ShieldAlert } from "lucide-react";
import type { ResearchReport } from "@/types";

interface ResearchTabProps {
  ticker: string;
}

export default function ResearchTab({ ticker }: ResearchTabProps) {
  const [report, setReport] = useState<ResearchReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetch("/api/generate-report", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ticker }),
    })
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.error || "Research generation failed");
        return data;
      })
      .then((d) => setReport(d.report))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [ticker]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-cherry-700 border-t-transparent" />
        <p className="mt-3 text-sm text-text-muted">
          Generating institutional research report for {ticker}...
        </p>
        <p className="mt-1 text-xs text-text-faint">This may take 10-20 seconds</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card flex flex-col items-center gap-2 p-10 text-center">
        <AlertTriangle className="h-6 w-6 text-danger" />
        <p className="text-sm font-medium text-text-primary">Failed to generate report</p>
        <p className="font-mono text-xs text-danger">{error}</p>
      </div>
    );
  }

  if (!report) return null;
  const s = report.sections;

  return (
    <div className="space-y-4 animate-fade-in">
      <ReportSection title="Executive Summary" content={s.executiveSummary} highlight />
      <ReportSection title="Business Model" content={s.businessModel} />
      <ReportSection title="Revenue Drivers" content={s.revenueDrivers} />
      <ReportSection title="Industry Analysis" content={s.industryAnalysis} />
      <ReportSection title="Competitive Position" content={s.competitivePosition} />
      <ReportSection title="Management Quality" content={s.managementQuality} />
      <ReportSection title="Financial Analysis" content={s.financialAnalysis} />
      <ReportSection title="Valuation Analysis" content={s.valuationAnalysis} />

      {/* SWOT */}
      <div className="card p-4">
        <p className="mb-3 text-sm font-semibold text-text-primary">SWOT Analysis</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <SwotBox
            title="Strengths"
            items={s.swotAnalysis.strengths}
            icon={<CheckCircle2 className="h-3.5 w-3.5" />}
            color="text-success"
          />
          <SwotBox
            title="Weaknesses"
            items={s.swotAnalysis.weaknesses}
            icon={<XCircle className="h-3.5 w-3.5" />}
            color="text-danger"
          />
          <SwotBox
            title="Opportunities"
            items={s.swotAnalysis.opportunities}
            icon={<Lightbulb className="h-3.5 w-3.5" />}
            color="text-hibiscus-300"
          />
          <SwotBox
            title="Threats"
            items={s.swotAnalysis.threats}
            icon={<ShieldAlert className="h-3.5 w-3.5" />}
            color="text-warning"
          />
        </div>
      </div>

      {/* Risks / Catalysts */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <ListCard title="Risks" items={s.risks} color="text-danger" />
        <ListCard title="Catalysts" items={s.catalysts} color="text-success" />
      </div>

      <ReportSection title="Investment Conclusion" content={s.investmentConclusion} highlight />
    </div>
  );
}

function ReportSection({
  title,
  content,
  highlight,
}: {
  title: string;
  content: string;
  highlight?: boolean;
}) {
  return (
    <div className={`card p-4 ${highlight ? "border-cherry-800 bg-cherry-950/20" : ""}`}>
      <p className="mb-2 text-sm font-semibold text-text-primary">{title}</p>
      <p className="whitespace-pre-line text-sm leading-relaxed text-text-secondary">{content}</p>
    </div>
  );
}

function SwotBox({
  title,
  items,
  icon,
  color,
}: {
  title: string;
  items: string[];
  icon: React.ReactNode;
  color: string;
}) {
  return (
    <div className="rounded-lg border border-bg-border bg-bg-tertiary p-3">
      <p className={`mb-2 flex items-center gap-1.5 text-xs font-semibold ${color}`}>
        {icon} {title}
      </p>
      <ul className="space-y-1">
        {items.map((item, i) => (
          <li key={i} className="text-xs text-text-secondary">
            • {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function ListCard({ title, items, color }: { title: string; items: string[]; color: string }) {
  return (
    <div className="card p-4">
      <p className={`mb-2 text-sm font-semibold ${color}`}>{title}</p>
      <ul className="space-y-1.5">
        {items.map((item, i) => (
          <li key={i} className="text-xs text-text-secondary">
            • {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
