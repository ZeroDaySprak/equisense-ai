import { NextRequest, NextResponse } from "next/server";
import { getQuote, getProfile } from "@/lib/fmp";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const ticker = searchParams.get("ticker");

  if (!ticker) {
    return NextResponse.json({ error: "Ticker is required" }, { status: 400 });
  }

  try {
    const [quote, profile] = await Promise.all([getQuote(ticker), getProfile(ticker)]);

    if (!quote) {
      return NextResponse.json({ error: `No data found for ${ticker}` }, { status: 404 });
    }

    return NextResponse.json({ quote, profile });
  } catch (error) {
    console.error("Quote error:", error);
    return NextResponse.json({ error: "Failed to fetch quote" }, { status: 500 });
  }
}
