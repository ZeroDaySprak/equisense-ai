"use client";

import { useState, useEffect } from "react";
import { AlertTriangle } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import StockHeader from "@/components/stock/StockHeader";
import StockTabsNav, { StockTab } from "@/components/stock/StockTabsNav";
import OverviewTab from "@/components/stock/OverviewTab";
import FinancialsTab from "@/components/stock/FinancialsTab";
import ResearchTab from "@/components/stock/ResearchTab";
import ThesisTab from "@/components/stock/ThesisTab";
import NewsTab from "@/components/stock/NewsTab";
import AiChatTab from "@/components/stock/AiChatTab";
import type {
  StockQuote,
  CompanyProfile,
  IncomeStatement,
  BalanceSheet,
  CashFlowStatement,
  KeyMetrics,
  Period,
} from "@/types";

interface StockPageClientProps {
  ticker: string;
}

export default function StockPageClient({ ticker }: StockPageClientProps) {
  const [tab, setTab] = useState<StockTab>("Overview");
  const [quote, setQuote] = useState<StockQuote | null>(null);
  const [profile, setProfile] = useState<CompanyProfile | null>(null);
  const [income, setIncome] = useState<IncomeStatement[]>([]);
  const [balance, setBalance] = useState<BalanceSheet[]>([]);
  const [cashFlow, setCashFlow] = useState<CashFlowStatement[]>([]);
  const [metrics, setMetrics] = useState<KeyMetrics[]>([]);
  const [period, setPeriod] = useState<Period>("annual");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    Promise.all([
      fetch(`/api/quote?ticker=${ticker}`).then((r) => r.json()),
      fetch(`/api/financials?ticker=${ticker}&period=${period}`).then((r) => r.json()),
    ])
      .then(([quoteData, finData]) => {
        if (quoteData.error) throw new Error(quoteData.error);
        setQuote(quoteData.quote);
        setProfile(quoteData.profile);
        setIncome(finData.income ?? []);
        setBalance(finData.balance ?? []);
        setCashFlow(finData.cashFlow ?? []);
        setMetrics(finData.metrics ?? []);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [ticker, period]);

  if (loading) {
    return (
      <main className="min-h-screen bg-bg-primary">
        <Navbar />
        <div className="mx-auto max-w-screen-2xl px-4 py-10 lg:px-6">
          <div className="space-y-4">
            <div className="skeleton h-32" />
            <div className="skeleton h-10 w-80" />
            <div className="grid grid-cols-6 gap-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="skeleton h-16" />
              ))}
            </div>
            <div className="skeleton h-64" />
          </div>
        </div>
      </main>
    );
  }

  if (error || !quote || !profile) {
    return (
      <main className="min-h-screen bg-bg-primary">
        <Navbar />
        <div className="mx-auto flex max-w-screen-2xl flex-col items-center justify-center gap-3 px-4 py-24 text-center">
          <AlertTriangle className="h-8 w-8 text-danger" />
          <p className="text-lg font-semibold text-text-primary">Could not load {ticker}</p>
          <p className="text-sm text-danger">{error ?? "Stock not found"}</p>
          <p className="max-w-md text-xs text-text-muted">
            Verify the ticker symbol is correct and that your{" "}
            <code className="text-hibiscus-300">FMP_API_KEY</code> is configured.
          </p>
        </div>
        <Footer />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-bg-primary">
      <Navbar />
      <div className="mx-auto max-w-screen-2xl space-y-4 px-4 py-6 lg:px-6">
        <StockHeader quote={quote} profile={profile} />
        <StockTabsNav active={tab} onChange={setTab} />

        <div className="pb-10">
          {tab === "Overview" && (
            <OverviewTab quote={quote} profile={profile} metrics={metrics[0] ?? null} />
          )}
          {tab === "Financials" && (
            <FinancialsTab
              ticker={ticker}
              income={income}
              balance={balance}
              cashFlow={cashFlow}
              period={period}
              onPeriodChange={setPeriod}
            />
          )}
          {tab === "Research" && <ResearchTab ticker={ticker} />}
          {tab === "Thesis" && <ThesisTab ticker={ticker} />}
          {tab === "News" && <NewsTab ticker={ticker} />}
          {tab === "AI Chat" && <AiChatTab ticker={ticker} companyName={profile.companyName} />}
        </div>
      </div>
      <Footer />
    </main>
  );
}
