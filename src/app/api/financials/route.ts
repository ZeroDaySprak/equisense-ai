import { NextRequest, NextResponse } from "next/server";
import {
  getIncomeStatements,
  getBalanceSheets,
  getCashFlowStatements,
  getKeyMetrics,
} from "@/lib/fmp";
import type { Period } from "@/types";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const ticker = searchParams.get("ticker");
  const period = (searchParams.get("period") as Period) || "annual";

  if (!ticker) {
    return NextResponse.json({ error: "Ticker is required" }, { status: 400 });
  }

  try {
    const [income, balance, cashFlow, metrics] = await Promise.all([
      getIncomeStatements(ticker, period, 8),
      getBalanceSheets(ticker, period, 8),
      getCashFlowStatements(ticker, period, 8),
      getKeyMetrics(ticker, period, 8),
    ]);

    return NextResponse.json({
      income,
      balance,
      cashFlow,
      metrics,
    });
  } catch (error) {
    console.error("Financials error:", error);
    return NextResponse.json({ error: "Failed to fetch financials" }, { status: 500 });
  }
}
