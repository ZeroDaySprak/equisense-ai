"use client";

import { cn } from "@/lib/utils";

export const STOCK_TABS = [
  "Overview",
  "Financials",
  "Research",
  "Thesis",
  "News",
  "AI Chat",
] as const;

export type StockTab = (typeof STOCK_TABS)[number];

interface StockTabsProps {
  active: StockTab;
  onChange: (tab: StockTab) => void;
}

export default function StockTabsNav({ active, onChange }: StockTabsProps) {
  return (
    <div className="flex gap-1 overflow-x-auto rounded-lg border border-bg-border bg-bg-tertiary p-1">
      {STOCK_TABS.map((tab) => (
        <button
          key={tab}
          onClick={() => onChange(tab)}
          className={cn(
            "whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-medium transition-all",
            active === tab
              ? "bg-cherry-700 text-hibiscus-100 shadow-cherry"
              : "text-text-muted hover:text-text-primary hover:bg-bg-hover"
          )}
        >
          {tab}
        </button>
      ))}
    </div>
  );
}
