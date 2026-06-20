import { NextRequest, NextResponse } from "next/server";
import { getHistoricalPrices } from "@/lib/fmp";
import type { Timeframe } from "@/types";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const ticker = searchParams.get("ticker");
  const timeframe = (searchParams.get("timeframe") as Timeframe) || "1Y";

  if (!ticker) {
    return NextResponse.json({ error: "Ticker is required" }, { status: 400 });
  }

  try {
    const prices = await getHistoricalPrices(ticker, timeframe);
    return NextResponse.json({ prices });
  } catch (error) {
    console.error("Historical prices error:", error);
    return NextResponse.json({ error: "Failed to fetch historical prices" }, { status: 500 });
  }
}
