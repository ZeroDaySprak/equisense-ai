import MetricCard from "@/components/ui/MetricCard";
import PriceChart from "@/components/charts/PriceChart";
import { formatLargeNumber, formatMultiple, formatPercent, getPriceChangeColor } from "@/lib/utils";
import type { StockQuote, CompanyProfile, KeyMetrics } from "@/types";

interface OverviewTabProps {
  quote: StockQuote;
  profile: CompanyProfile;
  metrics: KeyMetrics | null;
}

export default function OverviewTab({ quote, profile, metrics }: OverviewTabProps) {
  const enterpriseValue = metrics?.enterpriseValue;
  const evToEbitda = metrics?.enterpriseValueOverEBITDA;
  const roe = metrics?.roe ? metrics.roe * 100 : null;
  const roic = metrics?.roic ? metrics.roic * 100 : null;
  const debtToEquity = metrics?.debtToEquity;
  const fcfYield = metrics?.freeCashFlowYield ? metrics.freeCashFlowYield * 100 : null;
  const divYield = metrics?.dividendYield ? metrics.dividendYield * 100 : null;
  const pbRatio = metrics?.pbRatio;

  return (
    <div className="space-y-4">
      {/* Description */}
      {profile.description && (
        <div className="card p-4">
          <p className="text-sm leading-relaxed text-text-secondary line-clamp-4">
            {profile.description}
          </p>
        </div>
      )}

      {/* Key metrics grid */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        <MetricCard label="Market Cap" value={formatLargeNumber(quote.marketCap)} />
        <MetricCard label="Enterprise Value" value={formatLargeNumber(enterpriseValue)} />
        <MetricCard label="P/E" value={quote.pe ? formatMultiple(quote.pe) : "—"} />
        <MetricCard label="P/B" value={pbRatio ? formatMultiple(pbRatio) : "—"} />
        <MetricCard label="EV/EBITDA" value={evToEbitda ? formatMultiple(evToEbitda) : "—"} />
        <MetricCard
          label="ROE"
          value={roe !== null ? formatPercent(roe, false) : "—"}
          changeType={roe !== null && roe > 15 ? "positive" : undefined}
        />
        <MetricCard
          label="ROIC"
          value={roic !== null ? formatPercent(roic, false) : "—"}
          changeType={roic !== null && roic > 10 ? "positive" : undefined}
        />
        <MetricCard
          label="Debt/Equity"
          value={debtToEquity !== undefined ? debtToEquity.toFixed(2) : "—"}
          changeType={debtToEquity !== undefined && debtToEquity < 1 ? "positive" : "negative"}
        />
        <MetricCard
          label="FCF Yield"
          value={fcfYield !== null ? formatPercent(fcfYield, false) : "—"}
        />
        <MetricCard
          label="Dividend Yield"
          value={divYield !== null ? formatPercent(divYield, false) : "—"}
        />
        <MetricCard label="52W High" value={`$${quote.yearHigh?.toFixed(2) ?? "—"}`} />
        <MetricCard label="52W Low" value={`$${quote.yearLow?.toFixed(2) ?? "—"}`} />
      </div>

      {/* Price chart */}
      <PriceChart ticker={quote.symbol} currentPrice={quote.price} />

      {/* Trading stats */}
      <div className="card p-4">
        <p className="mb-3 text-sm font-medium text-text-primary">Trading Statistics</p>
        <div className="grid grid-cols-2 gap-y-3 sm:grid-cols-4">
          <Stat label="Open" value={`$${quote.open?.toFixed(2) ?? "—"}`} />
          <Stat label="Day High" value={`$${quote.high?.toFixed(2) ?? "—"}`} />
          <Stat label="Day Low" value={`$${quote.low?.toFixed(2) ?? "—"}`} />
          <Stat label="Volume" value={formatLargeNumber(quote.volume).replace("$", "")} />
          <Stat label="Avg Volume" value={formatLargeNumber(quote.avgVolume).replace("$", "")} />
          <Stat label="Shares Out" value={formatLargeNumber(quote.sharesOutstanding).replace("$", "")} />
          <Stat label="EPS" value={`$${quote.eps?.toFixed(2) ?? "—"}`} />
          <Stat label="Exchange" value={profile.exchangeShortName ?? quote.exchange ?? "—"} />
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[11px] text-text-muted">{label}</p>
      <p className="text-sm font-medium text-text-primary">{value}</p>
    </div>
  );
}
