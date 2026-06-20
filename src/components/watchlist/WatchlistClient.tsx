"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Star, Trash2, Plus } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { useWatchlist } from "@/lib/store";
import { cn, formatPrice, formatPercent, getPriceChangeColor } from "@/lib/utils";
import type { StockQuote } from "@/types";

export default function WatchlistClient() {
  const { items, addItem, removeItem } = useWatchlist();
  const [quotes, setQuotes] = useState<Record<string, StockQuote>>({});
  const [loading, setLoading] = useState(true);
  const [newTicker, setNewTicker] = useState("");

  useEffect(() => {
    if (items.length === 0) {
      setLoading(false);
      return;
    }
    setLoading(true);
    Promise.all(
      items.map((item) =>
        fetch(`/api/quote?ticker=${item.ticker}`)
          .then((r) => r.json())
          .then((d) => ({ ticker: item.ticker, quote: d.quote as StockQuote }))
          .catch(() => null)
      )
    )
      .then((results) => {
        const map: Record<string, StockQuote> = {};
        results.forEach((r) => {
          if (r?.quote) map[r.ticker] = r.quote;
        });
        setQuotes(map);
      })
      .finally(() => setLoading(false));
  }, [items]);

  function handleAdd() {
    const t = newTicker.trim().toUpperCase();
    if (!t) return;
    addItem({ ticker: t, name: t, addedAt: new Date().toISOString() });
    setNewTicker("");
  }

  return (
    <main className="min-h-screen bg-bg-primary">
      <Navbar />
      <div className="mx-auto max-w-screen-2xl px-4 py-6 lg:px-6">
        <div className="mb-5 flex items-center gap-2">
          <Star className="h-5 w-5 text-hibiscus-300" />
          <h1 className="text-lg font-bold text-text-primary">My Watchlist</h1>
        </div>

        {/* Add ticker */}
        <div className="mb-4 flex max-w-sm gap-2">
          <input
            type="text"
            value={newTicker}
            onChange={(e) => setNewTicker(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            placeholder="Add ticker (e.g. AMZN)"
            className="input-base py-2"
          />
          <button onClick={handleAdd} className="btn-primary flex items-center gap-1.5">
            <Plus className="h-4 w-4" /> Add
          </button>
        </div>

        {/* List */}
        <div className="card overflow-x-auto p-0">
          {items.length === 0 ? (
            <div className="p-12 text-center text-sm text-text-muted">
              Your watchlist is empty. Add a ticker above to get started.
            </div>
          ) : loading ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: items.length }).map((_, i) => (
                <div key={i} className="skeleton h-12" />
              ))}
            </div>
          ) : (
            <table className="data-table min-w-full">
              <thead>
                <tr>
                  <th>Ticker</th>
                  <th>Company</th>
                  <th className="text-right">Price</th>
                  <th className="text-right">Change</th>
                  <th className="text-right">Mkt Cap</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => {
                  const q = quotes[item.ticker];
                  return (
                    <tr key={item.ticker}>
                      <td>
                        <Link
                          href={`/stock/${item.ticker}`}
                          className="font-semibold text-hibiscus-300 hover:underline"
                        >
                          {item.ticker}
                        </Link>
                      </td>
                      <td className="max-w-[200px] truncate">{q?.name ?? item.name}</td>
                      <td className="text-right tabular-nums">{q ? formatPrice(q.price) : "—"}</td>
                      <td
                        className={cn(
                          "text-right tabular-nums font-medium",
                          q && getPriceChangeColor(q.changesPercentage)
                        )}
                      >
                        {q ? formatPercent(q.changesPercentage) : "—"}
                      </td>
                      <td className="text-right tabular-nums">
                        {q && q.marketCap
                          ? q.marketCap >= 1e9
                            ? `$${(q.marketCap / 1e9).toFixed(1)}B`
                            : `$${(q.marketCap / 1e6).toFixed(1)}M`
                          : "—"}
                      </td>
                      <td className="text-right">
                        <button
                          onClick={() => removeItem(item.ticker)}
                          className="text-text-faint hover:text-danger"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
      <Footer />
    </main>
  );
}
