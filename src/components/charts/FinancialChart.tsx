"use client";

import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { formatLargeNumber, formatPercent } from "@/lib/utils";

interface FinancialChartProps {
  title: string;
  data: { year: string; value: number }[];
  type?: "bar" | "line";
  color?: string;
  valueType?: "currency" | "percent" | "multiple";
  subtitle?: string;
}

const CustomTooltip = ({
  active,
  payload,
  label,
  valueType,
}: {
  active?: boolean;
  payload?: { value: number }[];
  label?: string;
  valueType?: "currency" | "percent" | "multiple";
}) => {
  if (active && payload && payload.length) {
    const val = payload[0].value;
    const formatted =
      valueType === "percent"
        ? formatPercent(val, false)
        : valueType === "multiple"
        ? `${val.toFixed(1)}x`
        : formatLargeNumber(val);
    return (
      <div className="rounded-lg border border-bg-border bg-bg-card px-3 py-2 shadow-card">
        <p className="text-[11px] text-text-muted">{label}</p>
        <p className="text-sm font-semibold text-text-primary">{formatted}</p>
      </div>
    );
  }
  return null;
};

export default function FinancialChart({
  title,
  data,
  type = "bar",
  color = "#7C0116",
  valueType = "currency",
  subtitle,
}: FinancialChartProps) {
  const hasData = data && data.length > 0;

  return (
    <div className="card p-4">
      <div className="mb-3">
        <p className="text-sm font-medium text-text-primary">{title}</p>
        {subtitle && <p className="text-[11px] text-text-muted">{subtitle}</p>}
      </div>
      <div className="h-40">
        {!hasData ? (
          <div className="flex h-full items-center justify-center text-xs text-text-faint">
            No data available
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            {type === "bar" ? (
              <BarChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2D1820" vertical={false} />
                <XAxis
                  dataKey="year"
                  tick={{ fill: "#5A404A", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "#5A404A", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  width={42}
                  tickFormatter={(v) =>
                    valueType === "percent" ? `${v}%` : formatLargeNumber(v)
                  }
                />
                <Tooltip content={<CustomTooltip valueType={valueType} />} />
                <Bar dataKey="value" fill={color} radius={[3, 3, 0, 0]} maxBarSize={36} />
              </BarChart>
            ) : (
              <LineChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2D1820" vertical={false} />
                <XAxis
                  dataKey="year"
                  tick={{ fill: "#5A404A", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "#5A404A", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  width={42}
                  tickFormatter={(v) =>
                    valueType === "percent" ? `${v}%` : formatLargeNumber(v)
                  }
                />
                <Tooltip content={<CustomTooltip valueType={valueType} />} />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke={color}
                  strokeWidth={2}
                  dot={{ fill: color, r: 3 }}
                  activeDot={{ r: 4 }}
                />
              </LineChart>
            )}
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
