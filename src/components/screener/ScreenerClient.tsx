"use client";

import { useState } from "react";
import Link from "next/link";
import { Filter, Search, Download, ArrowUpDown } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { cn, formatLargeNumber, formatPercent, getPriceChangeColor } from "@/lib/utils";
import type { StockQuote } from "@/types";

const SECTORS = [
  "All",
  "Technology",
  "Healthcare",
  "Financial Services",
  "Energy",
  "Consumer Cyclical",
  "Consumer Defensive",
  "Industrials",
  "Communication Services",
  "Basic Materials",
  "Real Estate",
  "Utilities",
];

const EXCHANGES = ["All", "NASDAQ", "NYSE", "AMEX", "NSE", "BSE"];

export default function ScreenerClient() {
  const [sector, setSector] = useState("All");
  const [exchange, setExchange] = useState("All");
  const [marketCapMin, setMarketCapMin] = useState("");
  const [marketCapMax, setMarketCapMax] = useState("");
  const [priceMin, setPriceMin] = useState("");
  const [priceMax, setPriceMax] = useState("");
  const [results, setResults] = useState<StockQuote[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [sortKey, setSortKey] = useState<keyof StockQuote>("marketCap");
  const [sortDesc, setSortDesc] = useState(true);

  async function runScreen() {
    setLoading(true);
    setHasSearched(true);
    try {
      const params = new URLSearchParams();
      if (sector !== "All") params.set("sector", sector);
      if (exchange !== "All") params.set("exchange", exchange);
      if (marketCapMin) params.set("marketCapMoreThan", (Number(marketCapMin) * 1e9).toString());
      if (marketCapMax) params.set("marketCapLowerThan", (Number(marketCapMax) * 1e9).toString());
      if (priceMin) params.set("priceMoreThan", priceMin);
      if (priceMax) params.set("priceLowerThan", priceMax);

      const res = await fetch(`/api/screener?${params}`);
      const data = await res.json();
      setResults(data.results ?? []);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  function toggleSort(key: keyof StockQuote) {
    if (sortKey === key) setSortDesc(!sortDesc);
    else {
      setSortKey(key);
      setSortDesc(true);
    }
  }

  const sorted = [...results].sort((a, b) => {
    const av = (a[sortKey] as number) ?? 0;
    const bv = (b[sortKey] as number) ?? 0;
    return sortDesc ? bv - av : av - bv;
  });

  function exportCSV() {
    if (results.length === 0) return;
    const headers = "Symbol,Name,Price,MarketCap,PE,Change%";
    const rows = results.map(
      (r) => `${r.symbol},"${r.name}",${r.price},${r.marketCap},${r.pe ?? ""},${r.changesPercentage}`
    );
    const csv = [headers, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "equisense_screener_results.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="min-h-screen bg-bg-primary">
      <Navbar />
      <div className="mx-auto max-w-screen-2xl px-4 py-6 lg:px-6">
        <div className="mb-5 flex items-center gap-2">
          <Filter className="h-4 w-4 text-hibiscus-300" />
          <h1 className="text-lg font-bold text-text-primary">Stock Screener</h1>
        </div>

        {/* Filters */}
        <div className="card mb-4 grid grid-cols-1 gap-3 p-4 sm:grid-cols-3 lg:grid-cols-6">
          <FilterSelect label="Sector" value={sector} onChange={setSector} options={SECTORS} />
          <FilterSelect label="Exchange" value={exchange} onChange={setExchange} options={EXCHANGES} />
          <FilterInput label="Min Mkt Cap ($B)" value={marketCapMin} onChange={setMarketCapMin} placeholder="0" />
          <FilterInput label="Max Mkt Cap ($B)" value={marketCapMax} onChange={setMarketCapMax} placeholder="∞" />
          <FilterInput label="Min Price" value={priceMin} onChange={setPriceMin} placeholder="0" />
          <FilterInput label="Max Price" value={priceMax} onChange={setPriceMax} placeholder="∞" />
        </div>

        <div className="mb-4 flex items-center gap-2">
          <button onClick={runScreen} disabled={loading} className="btn-primary flex items-center gap-1.5">
            <Search className="h-3.5 w-3.5" />
            {loading ? "Screening..." : "Run Screener"}
          </button>
          {results.length > 0 && (
            <button onClick={exportCSV} className="btn-secondary flex items-center gap-1.5">
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
          )}
          {results.length > 0 && (
            <span className="text-xs text-text-muted">{results.length} results</span>
          )}
        </div>

        {/* Results */}
        <div className="card overflow-x-auto p-0">
          {!hasSearched ? (
            <div className="p-12 text-center text-sm text-text-muted">
              Set your filters and run the screener to see matching stocks.
            </div>
          ) : loading ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="skeleton h-10" />
              ))}
            </div>
          ) : sorted.length === 0 ? (
            <div className="p-12 text-center text-sm text-text-muted">
              No stocks match your filters. Try adjusting your criteria.
            </div>
          ) : (
            <table className="data-table min-w-full">
              <thead>
                <tr>
                  <th>Ticker</th>
                  <th>Company</th>
                  <SortableHeader label="Price" k="price" sortKey={sortKey} sortDesc={sortDesc} onSort={toggleSort} />
                  <SortableHeader label="Mkt Cap" k="marketCap" sortKey={sortKey} sortDesc={sortDesc} onSort={toggleSort} />
                  <SortableHeader label="P/E" k="pe" sortKey={sortKey} sortDesc={sortDesc} onSort={toggleSort} />
                  <SortableHeader label="Change" k="changesPercentage" sortKey={sortKey} sortDesc={sortDesc} onSort={toggleSort} />
                  <th>Exchange</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((s) => (
                  <tr key={s.symbol}>
                    <td>
                      <Link href={`/stock/${s.symbol}`} className="font-semibold text-hibiscus-300 hover:underline">
                        {s.symbol}
                      </Link>
                    </td>
                    <td className="max-w-[200px] truncate">{s.name}</td>
                    <td className="text-right tabular-nums">${s.price?.toFixed(2)}</td>
                    <td className="text-right tabular-nums">{formatLargeNumber(s.marketCap)}</td>
                    <td className="text-right tabular-nums">{s.pe ? `${s.pe.toFixed(1)}x` : "—"}</td>
                    <td className={cn("text-right tabular-nums font-medium", getPriceChangeColor(s.changesPercentage))}>
                      {formatPercent(s.changesPercentage)}
                    </td>
                    <td className="text-text-muted">{s.exchange}</td>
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

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <div>
      <label className="mb-1 block text-[11px] text-text-muted">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="input-base py-2 text-xs"
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </div>
  );
}

function FilterInput({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="mb-1 block text-[11px] text-text-muted">{label}</label>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="input-base py-2 text-xs"
      />
    </div>
  );
}

function SortableHeader({
  label,
  k,
  sortKey,
  sortDesc,
  onSort,
}: {
  label: string;
  k: keyof StockQuote;
  sortKey: keyof StockQuote;
  sortDesc: boolean;
  onSort: (k: keyof StockQuote) => void;
}) {
  return (
    <th
      onClick={() => onSort(k)}
      className="cursor-pointer select-none text-right hover:text-hibiscus-300"
    >
      <span className="inline-flex items-center gap-1">
        {label}
        <ArrowUpDown className={cn("h-2.5 w-2.5", sortKey === k && "text-hibiscus-300")} />
      </span>
    </th>
  );
}
