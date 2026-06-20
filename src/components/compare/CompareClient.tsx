"use client";

import { useState } from "react";
import { Plus, X, ArrowRightLeft, Trophy, Sparkles } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { cn, formatLargeNumber, formatPercent, formatMultiple, getPriceChangeColor } from "@/lib/utils";
import type { StockQuote, CompanyProfile, KeyMetrics } from "@/types";

interface CompareResult {
  ticker: string;
  quote: StockQuote;
  profile: CompanyProfile;
  metrics: KeyMetrics | null;
}

interface CompareResponse {
  results: CompareResult[];
  winners: {
    growth: string;
    profitability: string;
    valuation: string;
    balanceSheet: string;
    overall: string;
  };
  aiVerdict: string;
}

export default function CompareClient() {
  const [tickers, setTickers] = useState<string[]>(["", ""]);
  const [data, setData] = useState<CompareResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function updateTicker(i: number, value: string) {
    const next = [...tickers];
    next[i] = value.toUpperCase();
    setTickers(next);
  }

  function addTicker() {
    if (tickers.length < 5) setTickers([...tickers, ""]);
  }

  function removeTicker(i: number) {
    if (tickers.length > 2) setTickers(tickers.filter((_, idx) => idx !== i));
  }

  async function runCompare() {
    const valid = tickers.filter((t) => t.trim().length > 0);
    if (valid.length < 2) {
      setError("Enter at least 2 tickers to compare");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tickers: valid }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Comparison failed");
      setData(json);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Comparison failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-bg-primary">
      <Navbar />
      <div className="mx-auto max-w-screen-2xl px-4 py-6 lg:px-6">
        <div className="mb-5 flex items-center gap-2">
          <ArrowRightLeft className="h-4 w-4 text-hibiscus-300" />
          <h1 className="text-lg font-bold text-text-primary">Compare Stocks</h1>
        </div>

        {/* Ticker inputs */}
        <div className="card mb-4 p-4">
          <div className="flex flex-wrap items-center gap-2">
            {tickers.map((t, i) => (
              <div key={i} className="relative">
                <input
                  type="text"
                  value={t}
                  onChange={(e) => updateTicker(i, e.target.value)}
                  placeholder={`Ticker ${i + 1}`}
                  className="input-base w-32 py-2 pr-7 text-sm"
                />
                {tickers.length > 2 && (
                  <button
                    onClick={() => removeTicker(i)}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 text-text-faint hover:text-danger"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            ))}
            {tickers.length < 5 && (
              <button
                onClick={addTicker}
                className="flex h-[38px] w-[38px] items-center justify-center rounded-lg border border-dashed border-bg-border text-text-muted hover:border-cherry-700 hover:text-hibiscus-300"
              >
                <Plus className="h-4 w-4" />
              </button>
            )}
            <button onClick={runCompare} disabled={loading} className="btn-primary ml-2">
              {loading ? "Comparing..." : "Compare"}
            </button>
          </div>
          {error && <p className="mt-2 text-xs text-danger">{error}</p>}
        </div>

        {/* Results */}
        {data && (
          <div className="space-y-4 animate-fade-in">
            {/* Winner badges */}
            <div className="card grid grid-cols-2 gap-3 p-4 sm:grid-cols-5">
              <WinnerBox label="Growth" ticker={data.winners.growth} />
              <WinnerBox label="Profitability" ticker={data.winners.profitability} />
              <WinnerBox label="Valuation" ticker={data.winners.valuation} />
              <WinnerBox label="Balance Sheet" ticker={data.winners.balanceSheet} />
              <WinnerBox label="Overall Winner" ticker={data.winners.overall} highlight />
            </div>

            {/* Comparison cards */}
            <div
              className="grid gap-3"
              style={{
                gridTemplateColumns: `repeat(${Math.min(data.results.length, 5)}, minmax(0, 1fr))`,
              }}
            >
              {data.results.map((r) => (
                <CompareCard key={r.ticker} result={r} winners={data.winners} />
              ))}
            </div>

            {/* AI verdict */}
            {data.aiVerdict && (
              <div className="rounded-xl border border-cherry-800/40 bg-cherry-950/20 p-4">
                <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-hibiscus-300">
                  <Sparkles className="h-3.5 w-3.5" /> AI Analyst Verdict
                </p>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-text-secondary">
                  {data.aiVerdict}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
      <Footer />
    </main>
  );
}

function WinnerBox({ label, ticker, highlight }: { label: string; ticker: string; highlight?: boolean }) {
  return (
    <div className={cn("rounded-lg p-3 text-center", highlight ? "bg-cherry-700/20 border border-cherry-600" : "bg-bg-tertiary")}>
      {highlight && <Trophy className="mx-auto mb-1 h-4 w-4 text-hibiscus-300" />}
      <p className="text-[10px] uppercase tracking-wider text-text-muted">{label}</p>
      <p className={cn("text-sm font-bold", highlight ? "text-hibiscus-200" : "text-text-primary")}>{ticker}</p>
    </div>
  );
}

function CompareCard({
  result,
  winners,
}: {
  result: CompareResult;
  winners: CompareResponse["winners"];
}) {
  const { ticker, quote, profile, metrics } = result;

  const metricRows: [string, string, boolean][] = [
    ["Price", `$${quote.price?.toFixed(2) ?? "—"}`, false],
    ["Market Cap", formatLargeNumber(quote.marketCap), false],
    ["P/E Ratio", quote.pe ? formatMultiple(quote.pe) : "—", winners.valuation === ticker],
    ["ROE", metrics?.roe ? formatPercent(metrics.roe * 100, false) : "—", winners.profitability === ticker],
    ["Debt/Equity", metrics?.debtToEquity?.toFixed(2) ?? "—", winners.balanceSheet === ticker],
    ["Change %", formatPercent(quote.changesPercentage), winners.growth === ticker],
    ["FCF Yield", metrics?.freeCashFlowYield ? formatPercent(metrics.freeCashFlowYield * 100, false) : "—", false],
    ["P/B Ratio", metrics?.pbRatio ? formatMultiple(metrics.pbRatio) : "—", false],
  ];

  return (
    <div className={cn("card p-4", winners.overall === ticker && "border-cherry-600 shadow-cherry")}>
      <div className="mb-3 flex items-center justify-between">
        <div>
          <p className="text-base font-bold text-hibiscus-300">{ticker}</p>
          <p className="truncate text-[11px] text-text-faint">{profile.companyName}</p>
        </div>
        {winners.overall === ticker && <Trophy className="h-4 w-4 text-hibiscus-300" />}
      </div>
      <div className="space-y-1">
        {metricRows.map(([label, value, isWinner]) => (
          <div key={label} className="flex items-center justify-between border-b border-bg-border/50 py-1.5 last:border-0">
            <span className="text-xs text-text-muted">{label}</span>
            <span className={cn("text-xs font-medium", isWinner ? "text-success" : "text-text-primary")}>
              {value} {isWinner && "↑"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
