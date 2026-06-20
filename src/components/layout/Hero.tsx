"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, BrainCircuit, BarChart3, FileText, ArrowRight } from "lucide-react";

const QUICK_TICKERS = ["AAPL", "NVDA", "TSLA", "MSFT", "TCS", "RELIANCE"];

export default function Hero() {
  const router = useRouter();
  const [ticker, setTicker] = useState("");
  const [loading, setLoading] = useState(false);

  function handleGo(t?: string) {
    const symbol = (t || ticker).trim().toUpperCase();
    if (!symbol) return;
    setLoading(true);
    router.push(`/stock/${symbol}`);
  }

  return (
    <section className="relative overflow-hidden bg-hero-gradient px-4 pt-20 pb-16 lg:pt-28 lg:pb-24">
      {/* Background glow accents */}
      <div className="pointer-events-none absolute left-1/2 top-0 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-cherry-900/20 blur-3xl" />

      <div className="relative mx-auto max-w-3xl text-center">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cherry-800 bg-cherry-950/50 px-3 py-1">
          <span className="h-1.5 w-1.5 rounded-full bg-hibiscus-300 animate-pulse" />
          <span className="text-xs font-medium text-hibiscus-200">
            Powered by Claude AI · Real-time market data
          </span>
        </div>

        <h1 className="text-4xl font-bold leading-tight tracking-tight text-text-primary lg:text-5xl">
          Institutional research,
          <br />
          <span className="font-serif italic text-hibiscus-300">AI-generated.</span>
        </h1>

        <p className="mx-auto mt-4 max-w-lg text-sm text-text-secondary lg:text-base">
          Enter a stock ticker to generate a comprehensive equity report with
          financial charts, AI analysis, and investment thesis.
        </p>

        {/* Search bar */}
        <div className="mx-auto mt-8 flex max-w-xl items-center gap-2 rounded-xl border border-bg-border bg-bg-card p-1.5 shadow-card focus-within:border-cherry-700">
          <Search className="ml-3 h-4 w-4 shrink-0 text-text-faint" />
          <input
            type="text"
            value={ticker}
            onChange={(e) => setTicker(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleGo()}
            placeholder="Search ticker — AAPL, NVDA, TSLA..."
            className="flex-1 bg-transparent px-1 py-2 text-sm text-text-primary placeholder:text-text-faint focus:outline-none"
          />
          <button
            onClick={() => handleGo()}
            disabled={loading || !ticker.trim()}
            className="btn-primary flex items-center gap-1.5 whitespace-nowrap disabled:opacity-50"
          >
            {loading ? (
              <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-hibiscus-200 border-t-transparent" />
            ) : (
              <>
                Generate Report
                <ArrowRight className="h-3.5 w-3.5" />
              </>
            )}
          </button>
        </div>

        {/* Quick tickers */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {QUICK_TICKERS.map((t) => (
            <button
              key={t}
              onClick={() => handleGo(t)}
              className="rounded-md border border-bg-border bg-bg-card px-3 py-1 text-xs font-medium text-text-secondary transition-colors hover:border-cherry-700 hover:text-hibiscus-200"
            >
              {t}
            </button>
          ))}
        </div>

        {/* Feature cards */}
        <div className="mx-auto mt-12 grid max-w-2xl grid-cols-1 gap-3 sm:grid-cols-3">
          <FeatureCard
            icon={<BrainCircuit className="h-4 w-4" />}
            title="AI-Powered Analysis"
            description="Deep fundamental research generated in seconds"
          />
          <FeatureCard
            icon={<BarChart3 className="h-4 w-4" />}
            title="Financial Charts"
            description="Revenue, profit, P/E, and ROE over 8 years"
          />
          <FeatureCard
            icon={<FileText className="h-4 w-4" />}
            title="Investment Thesis"
            description="Buy / Hold / Sell with price target and rationale"
          />
        </div>
      </div>
    </section>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="card-hover p-4 text-left">
      <div className="mb-2 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-cherry-700/15 text-hibiscus-300">
        {icon}
      </div>
      <p className="text-sm font-semibold text-text-primary">{title}</p>
      <p className="mt-0.5 text-xs text-text-muted">{description}</p>
    </div>
  );
}
