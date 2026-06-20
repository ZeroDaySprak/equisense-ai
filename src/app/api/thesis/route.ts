import { NextRequest, NextResponse } from "next/server";
import { getQuote, getProfile, getIncomeStatements, getKeyMetrics } from "@/lib/fmp";
import { generateInvestmentThesis } from "@/lib/anthropic";

export async function POST(req: NextRequest) {
  try {
    const { ticker } = await req.json();

    if (!ticker) {
      return NextResponse.json({ error: "Ticker is required" }, { status: 400 });
    }

    const [quote, profile, incomeStatements, keyMetrics] = await Promise.all([
      getQuote(ticker),
      getProfile(ticker),
      getIncomeStatements(ticker, "annual", 3),
      getKeyMetrics(ticker, "annual", 3),
    ]);

    if (!quote || !profile) {
      return NextResponse.json(
        { error: `Could not find data for ${ticker}` },
        { status: 404 }
      );
    }

    const thesis = await generateInvestmentThesis({
      quote,
      profile,
      incomeStatements,
      keyMetrics,
    });

    return NextResponse.json({ thesis });
  } catch (error) {
    console.error("Thesis generation error:", error);
    const message = error instanceof Error ? error.message : "Failed to generate thesis";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
