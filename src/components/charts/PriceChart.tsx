"use client";

import { useState, useEffect } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { Timeframe, HistoricalPrice } from "@/types";
import { formatPrice, formatPercent } from "@/lib/utils";

const TIMEFRAMES: Timeframe[] = ["1M", "6M", "1Y", "3Y", "5Y", "MAX"];

interface PriceChartProps {
  ticker: string;
  currentPrice?: number;
}

interface ChartPoint {
  date: string;
  price: number;
  label: string;
}

const CustomTooltip = ({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { value: number }[];
  label?: string;
}) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border border-bg-border bg-bg-card px-3 py-2 shadow-card">
        <p className="text-[11px] text-text-muted">{label}</p>
        <p className="text-sm font-semibold text-text-primary">
          {formatPrice(payload[0].value)}
        </p>
      </div>
    );
  }
  return null;
};

export default function PriceChart({ ticker, currentPrice }: PriceChartProps) {
  const [timeframe, setTimeframe] = useState<Timeframe>("1Y");
  const [data, setData] = useState<ChartPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError(false);
    fetch(`/api/historical?ticker=${ticker}&timeframe=${timeframe}`)
      .then((r) => r.json())
      .then((d: { prices: HistoricalPrice[] }) => {
        const prices = d.prices ?? [];
        const formatted: ChartPoint[] = prices.map((p) => ({
          date: p.date,
          price: p.close,
          label: new Date(p.date).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: timeframe === "MAX" || timeframe === "5Y" ? "numeric" : undefined,
          }),
        }));
        setData(formatted);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [ticker, timeframe]);

  const isPositive =
    data.length >= 2 ? data[data.length - 1].price >= data[0].price : true;
  const changePercent =
    data.length >= 2
      ? ((data[data.length - 1].price - data[0].price) / data[0].price) * 100
      : 0;

  const strokeColor = isPositive ? "#2DD4A8" : "#FF4D6D";
  const fillColor = isPositive ? "rgba(45, 212, 168, 0.08)" : "rgba(255, 77, 109, 0.06)";

  const minPrice = data.length ? Math.min(...data.map((d) => d.price)) : 0;
  const maxPrice = data.length ? Math.max(...data.map((d) => d.price)) : 100;
  const pad = (maxPrice - minPrice) * 0.05;

  // Determine tick interval
  const tickCount = Math.min(data.length, 8);
  const interval = data.length > tickCount ? Math.floor(data.length / tickCount) : 0;

  return (
    <div className="card p-4">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div>
          <span className="text-sm font-medium text-text-primary">Price History</span>
          {data.length >= 2 && (
            <span
              className={`ml-2 text-xs font-semibold ${
                isPositive ? "text-success" : "text-danger"
              }`}
            >
              {formatPercent(changePercent)} over {timeframe}
            </span>
          )}
        </div>
        <div className="flex items-center gap-0.5 rounded-lg border border-bg-border bg-bg-tertiary p-0.5">
          {TIMEFRAMES.map((tf) => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`rounded px-2 py-1 text-[11px] font-medium transition-all ${
                timeframe === tf
                  ? "bg-cherry-700 text-hibiscus-100"
                  : "text-text-muted hover:text-text-primary"
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div className="h-52">
        {loading ? (
          <div className="flex h-full items-center justify-center">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-cherry-700 border-t-transparent" />
          </div>
        ) : error ? (
          <div className="flex h-full items-center justify-center text-xs text-text-muted">
            Failed to load price history
          </div>
        ) : data.length === 0 ? (
          <div className="flex h-full items-center justify-center text-xs text-text-muted">
            No price data available
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={strokeColor} stopOpacity={0.15} />
                  <stop offset="95%" stopColor={strokeColor} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#2D1820" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: "#5A404A", fontSize: 10 }}
                interval={interval}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                domain={[minPrice - pad, maxPrice + pad]}
                tick={{ fill: "#5A404A", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `$${Number(v).toFixed(0)}`}
                width={48}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="price"
                stroke={strokeColor}
                strokeWidth={1.5}
                fill="url(#priceGrad)"
                dot={false}
                activeDot={{ r: 3, fill: strokeColor, stroke: "none" }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
