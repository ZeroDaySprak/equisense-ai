import { TrendingUp, TrendingDown } from "lucide-react";
import { cn, formatPrice, formatPercent, getPriceChangeColor } from "@/lib/utils";
import type { StockQuote, CompanyProfile } from "@/types";

interface StockHeaderProps {
  quote: StockQuote;
  profile: CompanyProfile;
}

export default function StockHeader({ quote, profile }: StockHeaderProps) {
  const positive = (quote.change ?? 0) >= 0;

  return (
    <div className="card p-4 lg:p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-text-primary">{quote.symbol}</h1>
            <span className="badge-cherry">{profile.exchangeShortName ?? quote.exchange}</span>
            {profile.sector && (
              <span className="rounded border border-bg-border bg-bg-tertiary px-2 py-0.5 text-[11px] text-text-muted">
                {profile.sector}
              </span>
            )}
          </div>
          <p className="mt-0.5 text-sm text-text-secondary">{profile.companyName}</p>
          {profile.description && (
            <p className="mt-2 max-w-2xl text-xs leading-relaxed text-text-muted line-clamp-2">
              {profile.description}
            </p>
          )}
        </div>

        <div className="text-right">
          <p className="text-2xl font-bold text-text-primary">{formatPrice(quote.price)}</p>
          <div
            className={cn(
              "flex items-center justify-end gap-1 text-sm font-medium",
              getPriceChangeColor(quote.change)
            )}
          >
            {positive ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
            {formatPrice(Math.abs(quote.change))} ({formatPercent(quote.changesPercentage)})
          </div>
          <p className="mt-0.5 text-[11px] text-text-faint">
            Mkt Cap: {(() => {
              const v = quote.marketCap;
              if (!v) return "—";
              if (v >= 1e12) return `$${(v / 1e12).toFixed(2)}T`;
              if (v >= 1e9) return `$${(v / 1e9).toFixed(2)}B`;
              return `$${(v / 1e6).toFixed(2)}M`;
            })()}
          </p>
        </div>
      </div>
    </div>
  );
}
