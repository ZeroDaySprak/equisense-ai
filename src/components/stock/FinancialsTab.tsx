"use client";

import { useState, useMemo } from "react";
import { Download } from "lucide-react";
import FinancialChart from "@/components/charts/FinancialChart";
import { formatLargeNumber, formatPercent } from "@/lib/utils";
import type { IncomeStatement, BalanceSheet, CashFlowStatement, Period } from "@/types";

interface FinancialsTabProps {
  ticker: string;
  income: IncomeStatement[];
  balance: BalanceSheet[];
  cashFlow: CashFlowStatement[];
  period: Period;
  onPeriodChange: (p: Period) => void;
}

type StatementType = "income" | "balance" | "cashflow";

export default function FinancialsTab({
  ticker,
  income,
  balance,
  cashFlow,
  period,
  onPeriodChange,
}: FinancialsTabProps) {
  const [statement, setStatement] = useState<StatementType>("income");

  const years = income.slice(0, 6).map((i) => i.calendarYear).reverse();

  const revenueData = useMemo(
    () =>
      income
        .slice(0, 6)
        .reverse()
        .map((i) => ({ year: i.calendarYear, value: i.revenue })),
    [income]
  );

  const netIncomeData = useMemo(
    () =>
      income
        .slice(0, 6)
        .reverse()
        .map((i) => ({ year: i.calendarYear, value: i.netIncome })),
    [income]
  );

  function exportCSV() {
    const rows =
      statement === "income"
        ? income
        : statement === "balance"
        ? balance
        : cashFlow;
    if (rows.length === 0) return;

    const headers = Object.keys(rows[0]).join(",");
    const csvRows = rows.map((r) => Object.values(r).join(","));
    const csv = [headers, ...csvRows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${ticker}_${statement}_${period}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4">
      {/* Charts */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <FinancialChart title="Revenue" data={revenueData} color="#7C0116" valueType="currency" subtitle="Annual, in USD" />
        <FinancialChart title="Net Income" data={netIncomeData} color="#E0A4B0" valueType="currency" subtitle="Annual, in USD" />
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 rounded-lg border border-bg-border bg-bg-tertiary p-0.5">
          {(["income", "balance", "cashflow"] as StatementType[]).map((s) => (
            <button
              key={s}
              onClick={() => setStatement(s)}
              className={`rounded px-3 py-1.5 text-xs font-medium transition-all ${
                statement === s
                  ? "bg-cherry-700 text-hibiscus-100"
                  : "text-text-muted hover:text-text-primary"
              }`}
            >
              {s === "income" ? "Income Statement" : s === "balance" ? "Balance Sheet" : "Cash Flow"}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg border border-bg-border bg-bg-tertiary p-0.5">
            <button
              onClick={() => onPeriodChange("annual")}
              className={`rounded px-3 py-1.5 text-xs font-medium transition-all ${
                period === "annual"
                  ? "bg-cherry-700 text-hibiscus-100"
                  : "text-text-muted hover:text-text-primary"
              }`}
            >
              Annual
            </button>
            <button
              onClick={() => onPeriodChange("quarter")}
              className={`rounded px-3 py-1.5 text-xs font-medium transition-all ${
                period === "quarter"
                  ? "bg-cherry-700 text-hibiscus-100"
                  : "text-text-muted hover:text-text-primary"
              }`}
            >
              Quarterly
            </button>
          </div>
          <button onClick={exportCSV} className="btn-secondary flex items-center gap-1.5 py-1.5">
            <Download className="h-3.5 w-3.5" />
            CSV
          </button>
        </div>
      </div>

      {/* Statement table */}
      <div className="card overflow-x-auto p-0">
        {statement === "income" && <IncomeTable data={income} />}
        {statement === "balance" && <BalanceTable data={balance} />}
        {statement === "cashflow" && <CashFlowTable data={cashFlow} />}
      </div>
    </div>
  );
}

function IncomeTable({ data }: { data: IncomeStatement[] }) {
  const rows: [string, (d: IncomeStatement) => string][] = [
    ["Revenue", (d) => formatLargeNumber(d.revenue)],
    ["Cost of Revenue", (d) => formatLargeNumber(d.costOfRevenue)],
    ["Gross Profit", (d) => formatLargeNumber(d.grossProfit)],
    ["Gross Margin", (d) => formatPercent(d.grossProfitRatio * 100, false)],
    ["Operating Expenses", (d) => formatLargeNumber(d.operatingExpenses)],
    ["Operating Income", (d) => formatLargeNumber(d.operatingIncome)],
    ["Operating Margin", (d) => formatPercent(d.operatingIncomeRatio * 100, false)],
    ["EBITDA", (d) => formatLargeNumber(d.ebitda)],
    ["Net Income", (d) => formatLargeNumber(d.netIncome)],
    ["Net Margin", (d) => formatPercent(d.netIncomeRatio * 100, false)],
    ["EPS (Diluted)", (d) => `$${d.epsdiluted?.toFixed(2) ?? "—"}`],
  ];
  return <StatementTable data={data} rows={rows} />;
}

function BalanceTable({ data }: { data: BalanceSheet[] }) {
  const rows: [string, (d: BalanceSheet) => string][] = [
    ["Cash & Equivalents", (d) => formatLargeNumber(d.cashAndCashEquivalents)],
    ["Total Current Assets", (d) => formatLargeNumber(d.totalCurrentAssets)],
    ["Total Assets", (d) => formatLargeNumber(d.totalAssets)],
    ["Total Current Liabilities", (d) => formatLargeNumber(d.totalCurrentLiabilities)],
    ["Total Liabilities", (d) => formatLargeNumber(d.totalLiabilities)],
    ["Total Debt", (d) => formatLargeNumber(d.totalDebt)],
    ["Net Debt", (d) => formatLargeNumber(d.netDebt)],
    ["Total Equity", (d) => formatLargeNumber(d.totalStockholdersEquity)],
  ];
  return <StatementTable data={data} rows={rows} />;
}

function CashFlowTable({ data }: { data: CashFlowStatement[] }) {
  const rows: [string, (d: CashFlowStatement) => string][] = [
    ["Operating Cash Flow", (d) => formatLargeNumber(d.operatingCashFlow)],
    ["Capital Expenditure", (d) => formatLargeNumber(d.capitalExpenditure)],
    ["Free Cash Flow", (d) => formatLargeNumber(d.freeCashFlow)],
    ["Investing Activities", (d) => formatLargeNumber(d.netCashUsedForInvestingActivites)],
    ["Financing Activities", (d) => formatLargeNumber(d.netCashUsedProvidedByFinancingActivities)],
    ["Dividends Paid", (d) => formatLargeNumber(d.dividendsPaid)],
    ["Net Change in Cash", (d) => formatLargeNumber(d.netChangeInCash)],
  ];
  return <StatementTable data={data} rows={rows} />;
}

function StatementTable<T extends { calendarYear: string }>({
  data,
  rows,
}: {
  data: T[];
  rows: [string, (d: T) => string][];
}) {
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center p-10 text-sm text-text-faint">
        No financial data available
      </div>
    );
  }

  const cols = data.slice(0, 6);

  return (
    <table className="data-table min-w-full">
      <thead>
        <tr>
          <th>Metric</th>
          {cols.map((d) => (
            <th key={d.calendarYear} className="text-right">
              {d.calendarYear}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(([label, accessor]) => (
          <tr key={label}>
            <td className="font-medium text-text-secondary">{label}</td>
            {cols.map((d) => (
              <td key={d.calendarYear} className="text-right tabular-nums">
                {accessor(d)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
