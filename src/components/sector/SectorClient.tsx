"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Layers, Sparkles } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { cn, formatLargeNumber, formatPercent, getPriceChangeColor } from "@/lib/utils";
import type { StockQuote } from "@/types";

const SECTOR_DISPLAY: Record<string, string> = {
  technology: "Technology",
  banking: "Banking",
  healthcare: "Healthcare",
  pharma: "Pharmaceuticals",
  energy: "Energy",
  fmcg: "FMCG",
  consumer: "Consumer",
  auto: "Automotive",
  chemicals: "Chemicals",
  realestate: "Real Estate",
  financialservices: "Financial Services",
};

const SECTOR_API_MAP: Record<string, string> = {
  technology: "Technology",
  banking: "Financial Services",
  healthcare: "Healthcare",
  pharma: "Healthcare",
  energy: "Energy",
  fmcg: "Consumer Defensive",
  consumer: "Consumer Cyclical",
  auto: "Consumer Cyclical",
  chemicals: "Basic Materials",
  realestate: "Real Estate",
  financialservices: "Financial Services",
};

const ALL_SECTORS = Object.keys(SECTOR_DISPLAY);

interface SectorClientProps {
  sector: string;
}

export default function SectorClient({ sector }: SectorClientProps) {
  const [companies, setCompanies] = useState<StockQuote[]>([]);
  const [loading, setLoading] = useState(true);
  const [aiSummary, setAiSummary] = useState<string>("");
  const [summaryLoading, setSummaryLoading] = useState(true);

  const displayName = SECTOR_DISPLAY[sector] ?? sector;
  const apiSector = SECTOR_API_MAP[sector] ?? sector;

  useEffect(() => {
    setLoading(true);
    fetch(`/api/screener?sector=${encodeURIComponent(apiSector)}`)
      .then((r) => r.json())
      .then((d) => setCompanies(d.results ?? []))
      .finally(() => setLoading(false));
  }, [apiSector]);

  useEffect(() => {
    setSummaryLoading(true);
    fetch("/api/ai-chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: [
          {
            role: "user",
            content: `In 3-4 sentences, summarize the current state of the ${displayName} sector: key trends, growth drivers, valuation environment, and outlook for investors.`,
          },
        ],
      }),
    })
      .then((r) => r.json())
      .then((d) => setAiSummary(d.reply ?? ""))
      .catch(() => setAiSummary(""))
      .finally(() => setSummaryLoading(false));
  }, [displayName]);

  const avgPe =
    companies.filter((c) => c.pe).reduce((sum, c) => sum + (c.pe ?? 0), 0) /
    (companies.filter((c) => c.pe).length || 1);

  const topCompanies = [...companies].sort((a, b) => (b.marketCap ?? 0) - (a.marketCap ?? 0)).slice(0, 15);

  return (
    <main className="min-h-screen bg-bg-primary">
      <Navbar />
      <div className="mx-auto max-w-screen-2xl px-4 py-6 lg:px-6">
        {/* Sector pills */}
        <div className="mb-5 flex flex-wrap gap-1.5">
          {ALL_SECTORS.map((s) => (
            <Link
              key={s}
              href={`/sector/${s}`}
              className={cn(
                "rounded-md border px-3 py-1 text-xs font-medium transition-colors",
                s === sector
                  ? "border-cherry-600 bg-cherry-700/20 text-hibiscus-200"
                  : "border-bg-border text-text-muted hover:border-cherry-800 hover:text-text-primary"
              )}
            >
              {SECTOR_DISPLAY[s]}
            </Link>
          ))}
        </div>

        <div className="mb-4 flex items-center gap-2">
          <Layers className="h-5 w-5 text-hibiscus-300" />
          <h1 className="text-xl font-bold text-text-primary">{displayName} Sector</h1>
        </div>

        {/* AI Summary */}
        <div className="card mb-4 border-cherry-800/40 bg-cherry-950/15 p-4">
          <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-hibiscus-300">
            <Sparkles className="h-3.5 w-3.5" /> AI Sector Summary
          </p>
          {summaryLoading ? (
            <div className="space-y-2">
              <div className="skeleton h-3 w-full" />
              <div className="skeleton h-3 w-5/6" />
            </div>
          ) : (
            <p className="text-sm leading-relaxed text-text-secondary">
              {aiSummary || "Sector summary unavailable."}
            </p>
          )}
        </div>

        {/* Stats */}
        <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="card p-3">
            <p className="text-[11px] text-text-muted">Companies Tracked</p>
            <p className="text-lg font-bold text-text-primary">{companies.length}</p>
          </div>
          <div className="card p-3">
            <p className="text-[11px] text-text-muted">Avg P/E Ratio</p>
            <p className="text-lg font-bold text-text-primary">{avgPe ? `${avgPe.toFixed(1)}x` : "—"}</p>
          </div>
          <div className="card p-3">
            <p className="text-[11px] text-text-muted">Total Market Cap</p>
            <p className="text-lg font-bold text-text-primary">
              {formatLargeNumber(companies.reduce((s, c) => s + (c.marketCap ?? 0), 0))}
            </p>
          </div>
          <div className="card p-3">
            <p className="text-[11px] text-text-muted">Avg Day Change</p>
            <p
              className={cn(
                "text-lg font-bold",
                getPriceChangeColor(
                  companies.reduce((s, c) => s + (c.changesPercentage ?? 0), 0) / (companies.length || 1)
                )
              )}
            >
              {formatPercent(
                companies.reduce((s, c) => s + (c.changesPercentage ?? 0), 0) / (companies.length || 1)
              )}
            </p>
          </div>
        </div>

        {/* Top companies table */}
        <div className="card overflow-x-auto p-0">
          <div className="border-b border-bg-border px-4 py-3">
            <p className="text-sm font-semibold text-text-primary">Top Companies by Market Cap</p>
          </div>
          {loading ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="skeleton h-10" />
              ))}
            </div>
          ) : topCompanies.length === 0 ? (
            <div className="p-10 text-center text-sm text-text-muted">
              No companies found for this sector.
            </div>
          ) : (
            <table className="data-table min-w-full">
              <thead>
                <tr>
                  <th>Ticker</th>
                  <th>Company</th>
                  <th className="text-right">Price</th>
                  <th className="text-right">Mkt Cap</th>
                  <th className="text-right">P/E</th>
                  <th className="text-right">Change</th>
                </tr>
              </thead>
              <tbody>
                {topCompanies.map((c) => (
                  <tr key={c.symbol}>
                    <td>
                      <Link href={`/stock/${c.symbol}`} className="font-semibold text-hibiscus-300 hover:underline">
                        {c.symbol}
                      </Link>
                    </td>
                    <td className="max-w-[220px] truncate">{c.name}</td>
                    <td className="text-right tabular-nums">${c.price?.toFixed(2)}</td>
                    <td className="text-right tabular-nums">{formatLargeNumber(c.marketCap)}</td>
                    <td className="text-right tabular-nums">{c.pe ? `${c.pe.toFixed(1)}x` : "—"}</td>
                    <td className={cn("text-right tabular-nums font-medium", getPriceChangeColor(c.changesPercentage))}>
                      {formatPercent(c.changesPercentage)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
      <Footer />
    </main>
  );
}
