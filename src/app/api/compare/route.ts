import { NextRequest, NextResponse } from "next/server";
import { getQuote, getProfile, getKeyMetrics } from "@/lib/fmp";
import { compareStocksAI } from "@/lib/anthropic";

export async function POST(req: NextRequest) {
  try {
    const { tickers } = (await req.json()) as { tickers: string[] };

    if (!tickers || tickers.length < 2 || tickers.length > 5) {
      return NextResponse.json(
        { error: "Provide between 2 and 5 tickers to compare" },
        { status: 400 }
      );
    }

    const results = await Promise.all(
      tickers.map(async (ticker) => {
        const [quote, profile, metrics] = await Promise.all([
          getQuote(ticker),
          getProfile(ticker),
          getKeyMetrics(ticker, "annual", 1),
        ]);
        return { ticker, quote, profile, metrics: metrics[0] ?? null };
      })
    );

    const valid = results.filter((r) => r.quote && r.profile);
    if (valid.length < 2) {
      return NextResponse.json(
        { error: "Could not find sufficient data for the provided tickers" },
        { status: 404 }
      );
    }

    // Determine winners
    const growthWinner = valid.reduce((best, cur) =>
      (cur.quote?.changesPercentage ?? -999) > (best.quote?.changesPercentage ?? -999) ? cur : best
    ).ticker;

    const profitabilityWinner = valid.reduce((best, cur) =>
      (cur.metrics?.roe ?? -999) > (best.metrics?.roe ?? -999) ? cur : best
    ).ticker;

    const valuationWinner = valid.reduce((best, cur) => {
      const curPe = cur.quote?.pe ?? 9999;
      const bestPe = best.quote?.pe ?? 9999;
      return curPe > 0 && curPe < bestPe ? cur : best;
    }).ticker;

    const balanceSheetWinner = valid.reduce((best, cur) =>
      (cur.metrics?.debtToEquity ?? 999) < (best.metrics?.debtToEquity ?? 999) ? cur : best
    ).ticker;

    // Overall winner — simple weighted scoring
    const scores = valid.map((v) => {
      let score = 0;
      if (v.ticker === growthWinner) score += 1;
      if (v.ticker === profitabilityWinner) score += 1;
      if (v.ticker === valuationWinner) score += 1;
      if (v.ticker === balanceSheetWinner) score += 1;
      return { ticker: v.ticker, score };
    });
    const overallWinner = scores.reduce((best, cur) => (cur.score > best.score ? cur : best))
      .ticker;

    let aiVerdict = "";
    if (valid.length === 2 && valid[0].quote && valid[1].quote && valid[0].profile && valid[1].profile) {
      try {
        aiVerdict = await compareStocksAI({
          ticker1: valid[0].ticker,
          ticker2: valid[1].ticker,
          quote1: valid[0].quote,
          quote2: valid[1].quote,
          profile1: valid[0].profile,
          profile2: valid[1].profile,
          metrics1: valid[0].metrics,
          metrics2: valid[1].metrics,
        });
      } catch {
        aiVerdict = "AI comparison analysis unavailable. Please check your Anthropic API key configuration.";
      }
    }

    return NextResponse.json({
      results: valid,
      winners: {
        growth: growthWinner,
        profitability: profitabilityWinner,
        valuation: valuationWinner,
        balanceSheet: balanceSheetWinner,
        overall: overallWinner,
      },
      aiVerdict,
    });
  } catch (error) {
    console.error("Compare error:", error);
    const message = error instanceof Error ? error.message : "Comparison failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
