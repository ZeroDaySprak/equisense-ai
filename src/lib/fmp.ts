// ============================================================
// EQUISENSE AI — Financial Data Client (FMP + Alpha Vantage)
// ============================================================

import type {
  StockQuote,
  CompanyProfile,
  IncomeStatement,
  BalanceSheet,
  CashFlowStatement,
  KeyMetrics,
  HistoricalPrice,
  SearchResult,
  NewsItem,
  Timeframe,
  Period,
} from "@/types";

const FMP_BASE = "https://financialmodelingprep.com/api/v3";
const FMP_KEY = process.env.FMP_API_KEY || "demo";

const CACHE = new Map<string, { data: unknown; ts: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

async function fmpFetch<T>(path: string, params?: Record<string, string>): Promise<T> {
  const searchParams = new URLSearchParams({ apikey: FMP_KEY, ...params });
  const url = `${FMP_BASE}/${path}?${searchParams}`;
  const cacheKey = url;

  const cached = CACHE.get(cacheKey);
  if (cached && Date.now() - cached.ts < CACHE_TTL) {
    return cached.data as T;
  }

  const res = await fetch(url, { next: { revalidate: 300 } });

  if (!res.ok) {
    throw new Error(`FMP API error: ${res.status} ${res.statusText}`);
  }

  const data = await res.json();

  if (data && typeof data === "object" && "Error Message" in data) {
    throw new Error(`FMP: ${(data as { "Error Message": string })["Error Message"]}`);
  }

  CACHE.set(cacheKey, { data, ts: Date.now() });
  return data as T;
}

// ── Quote ──────────────────────────────────────────────────
export async function getQuote(ticker: string): Promise<StockQuote | null> {
  try {
    const data = await fmpFetch<StockQuote[]>(`quote/${ticker.toUpperCase()}`);
    return Array.isArray(data) && data.length > 0 ? data[0] : null;
  } catch {
    return null;
  }
}

export async function getBulkQuotes(tickers: string[]): Promise<StockQuote[]> {
  try {
    const joined = tickers.map((t) => t.toUpperCase()).join(",");
    const data = await fmpFetch<StockQuote[]>(`quote/${joined}`);
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

// ── Profile ────────────────────────────────────────────────
export async function getProfile(ticker: string): Promise<CompanyProfile | null> {
  try {
    const data = await fmpFetch<CompanyProfile[]>(`profile/${ticker.toUpperCase()}`);
    return Array.isArray(data) && data.length > 0 ? data[0] : null;
  } catch {
    return null;
  }
}

// ── Financials ─────────────────────────────────────────────
export async function getIncomeStatements(
  ticker: string,
  period: Period = "annual",
  limit = 8
): Promise<IncomeStatement[]> {
  try {
    const data = await fmpFetch<IncomeStatement[]>(`income-statement/${ticker.toUpperCase()}`, {
      period,
      limit: limit.toString(),
    });
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export async function getBalanceSheets(
  ticker: string,
  period: Period = "annual",
  limit = 8
): Promise<BalanceSheet[]> {
  try {
    const data = await fmpFetch<BalanceSheet[]>(`balance-sheet-statement/${ticker.toUpperCase()}`, {
      period,
      limit: limit.toString(),
    });
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export async function getCashFlowStatements(
  ticker: string,
  period: Period = "annual",
  limit = 8
): Promise<CashFlowStatement[]> {
  try {
    const data = await fmpFetch<CashFlowStatement[]>(`cash-flow-statement/${ticker.toUpperCase()}`, {
      period,
      limit: limit.toString(),
    });
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

// ── Key Metrics ────────────────────────────────────────────
export async function getKeyMetrics(
  ticker: string,
  period: Period = "annual",
  limit = 8
): Promise<KeyMetrics[]> {
  try {
    const data = await fmpFetch<KeyMetrics[]>(`key-metrics/${ticker.toUpperCase()}`, {
      period,
      limit: limit.toString(),
    });
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

// ── Historical Prices ──────────────────────────────────────
const TF_PARAMS: Record<Timeframe, { timeseries?: string; from?: string }> = {
  "1D": { timeseries: "1" },
  "1W": { timeseries: "7" },
  "1M": { timeseries: "30" },
  "6M": { timeseries: "180" },
  "1Y": { timeseries: "365" },
  "3Y": { timeseries: "1095" },
  "5Y": { timeseries: "1825" },
  MAX: {},
};

export async function getHistoricalPrices(
  ticker: string,
  timeframe: Timeframe = "1Y"
): Promise<HistoricalPrice[]> {
  try {
    const params = TF_PARAMS[timeframe];
    const strParams: Record<string, string> = {};
    if (params.timeseries) strParams.timeseries = params.timeseries;
    if (params.from) strParams.from = params.from;

    const data = await fmpFetch<{ historical: HistoricalPrice[] }>(
      `historical-price-full/${ticker.toUpperCase()}`,
      strParams
    );
    const hist = data?.historical ?? [];
    return hist.slice().reverse();
  } catch {
    return [];
  }
}

// ── Search ─────────────────────────────────────────────────
export async function searchStocks(query: string, limit = 10): Promise<SearchResult[]> {
  try {
    const data = await fmpFetch<SearchResult[]>(`search`, {
      query,
      limit: limit.toString(),
    });
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

// ── News ───────────────────────────────────────────────────
export async function getStockNews(ticker: string, limit = 15): Promise<NewsItem[]> {
  try {
    const data = await fmpFetch<NewsItem[]>(`stock_news`, {
      tickers: ticker.toUpperCase(),
      limit: limit.toString(),
    });
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

// ── Market Indices ─────────────────────────────────────────
export async function getMarketIndices(): Promise<StockQuote[]> {
  try {
    const symbols = ["^GSPC", "^IXIC", "^DJI", "^NSEI", "^BSESN"];
    const data = await fmpFetch<StockQuote[]>(`quote/${symbols.join(",")}`);
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

// ── Sector Performance ─────────────────────────────────────
export async function getSectorPerformance(): Promise<{ sector: string; changesPercentage: string }[]> {
  try {
    const data = await fmpFetch<{ sector: string; changesPercentage: string }[]>(
      `sectors-performance`
    );
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

// ── Screener ───────────────────────────────────────────────
export interface ScreenerParams {
  sector?: string;
  industry?: string;
  exchange?: string;
  marketCapMoreThan?: number;
  marketCapLowerThan?: number;
  betaMoreThan?: number;
  betaLowerThan?: number;
  volumeMoreThan?: number;
  priceMoreThan?: number;
  priceLowerThan?: number;
  limit?: number;
}

export async function screenStocks(params: ScreenerParams): Promise<StockQuote[]> {
  try {
    const queryParams: Record<string, string> = {};
    if (params.sector) queryParams.sector = params.sector;
    if (params.industry) queryParams.industry = params.industry;
    if (params.exchange) queryParams.exchange = params.exchange;
    if (params.marketCapMoreThan) queryParams.marketCapMoreThan = params.marketCapMoreThan.toString();
    if (params.marketCapLowerThan) queryParams.marketCapLowerThan = params.marketCapLowerThan.toString();
    if (params.priceMoreThan) queryParams.priceMoreThan = params.priceMoreThan.toString();
    if (params.priceLowerThan) queryParams.priceLowerThan = params.priceLowerThan.toString();
    queryParams.limit = (params.limit ?? 50).toString();

    const data = await fmpFetch<StockQuote[]>(`stock-screener`, queryParams);
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

// ── Helpers ────────────────────────────────────────────────
export function formatNumber(
  value: number | null | undefined,
  type: "currency" | "percent" | "multiple" | "raw" = "raw"
): string {
  if (value === null || value === undefined || isNaN(value)) return "—";

  const abs = Math.abs(value);

  if (type === "percent") {
    return `${value >= 0 ? "+" : ""}${value.toFixed(2)}%`;
  }

  if (type === "multiple") {
    return `${value.toFixed(1)}x`;
  }

  let formatted: string;
  if (abs >= 1e12) formatted = `$${(value / 1e12).toFixed(2)}T`;
  else if (abs >= 1e9) formatted = `$${(value / 1e9).toFixed(2)}B`;
  else if (abs >= 1e6) formatted = `$${(value / 1e6).toFixed(2)}M`;
  else if (abs >= 1e3) formatted = `$${(value / 1e3).toFixed(1)}K`;
  else formatted = `$${value.toFixed(2)}`;

  if (type === "currency") return formatted;
  return formatted.replace("$", "");
}
