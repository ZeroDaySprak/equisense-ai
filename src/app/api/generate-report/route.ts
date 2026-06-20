import { NextRequest, NextResponse } from "next/server";
import { getQuote, getProfile, getIncomeStatements } from "@/lib/fmp";
import { generateResearchReport } from "@/lib/anthropic";

export async function POST(req: NextRequest) {
  try {
    const { ticker } = await req.json();

    if (!ticker) {
      return NextResponse.json({ error: "Ticker or company name is required" }, { status: 400 });
    }

    const [quote, profile, incomeStatements] = await Promise.all([
      getQuote(ticker),
      getProfile(ticker),
      getIncomeStatements(ticker, "annual", 3),
    ]);

    if (!quote || !profile) {
      return NextResponse.json(
        { error: `Could not find data for "${ticker}". Try a valid ticker symbol.` },
        { status: 404 }
      );
    }

    const report = await generateResearchReport({
      quote,
      profile,
      incomeStatements,
    });

    return NextResponse.json({ report });
  } catch (error) {
    console.error("Research generation error:", error);
    const message = error instanceof Error ? error.message : "Research generation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
