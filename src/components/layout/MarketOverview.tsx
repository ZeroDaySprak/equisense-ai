"use client";

import { useEffect, useState } from "react";
import { TrendingUp, TrendingDown } from "lucide-react";
import { formatPercent, formatPrice, cn } from "@/lib/utils";
import type { StockQuote } from "@/types";

interface SectorPerf {
  sector: string;
  changesPercentage: string;
}

export default function MarketOverview() {
  const [indices, setIndices] = useState<StockQuote[]>([]);
  const [sectors, setSectors] = useState<SectorPerf[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/market")
      .then((r) => r.json())
      .then((d) => {
        setIndices(d.indices ?? []);
        setSectors(d.sectors ?? []);
      })
      .finally(() => setLoading(false));
  }, []);

  const indexLabels: Record<string, string> = {
    "^GSPC": "S&P 500",
    "^IXIC": "NASDAQ",
    "^DJI": "DOW JONES",
    "^NSEI": "NIFTY 50",
    "^BSESN": "SENSEX",
  };

  return (
    <section className="mx-auto max-w-screen-2xl px-4 py-10 lg:px-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-text-muted">
          Market Overview
        </h2>
      </div>

      {/* Index ticker strip */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {loading
          ? Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="skeleton h-16" />
            ))
          : indices.length === 0
          ? Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="card p-3">
                <p className="text-xs text-text-muted">—</p>
                <p className="text-sm text-text-faint">No data</p>
              </div>
            ))
          : indices.map((idx) => {
              const positive = (idx.changesPercentage ?? 0) >= 0;
              return (
                <div key={idx.symbol} className="card p-3">
                  <p className="text-[11px] text-text-muted">
                    {indexLabels[idx.symbol] ?? idx.symbol}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-text-primary">
                    {formatPrice(idx.price)}
                  </p>
                  <div
                    className={cn(
                      "mt-0.5 flex items-center gap-1 text-[11px] font-medium",
                      positive ? "text-success" : "text-danger"
                    )}
                  >
                    {positive ? (
                      <TrendingUp className="h-3 w-3" />
                    ) : (
                      <TrendingDown className="h-3 w-3" />
                    )}
                    {formatPercent(idx.changesPercentage)}
                  </div>
                </div>
              );
            })}
      </div>

      {/* Sector heatmap */}
      <div className="mt-8">
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-text-muted">
          Sector Heatmap
        </h3>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
          {loading
            ? Array.from({ length: 11 }).map((_, i) => (
                <div key={i} className="skeleton h-14" />
              ))
            : sectors.length === 0
            ? Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="card p-3 text-center">
                  <p className="text-[11px] text-text-faint">No data</p>
                </div>
              ))
            : sectors.map((s) => {
                const pct = parseFloat(s.changesPercentage.replace("%", ""));
                const positive = pct >= 0;
                return (
                  <div
                    key={s.sector}
                    className="card-hover p-3 text-center"
                  >
                    <p className="truncate text-[11px] text-text-secondary">{s.sector}</p>
                    <p
                      className={cn(
                        "mt-1 text-sm font-semibold",
                        positive ? "text-success" : "text-danger"
                      )}
                    >
                      {formatPercent(pct)}
                    </p>
                  </div>
                );
              })}
        </div>
      </div>
    </section>
  );
}
