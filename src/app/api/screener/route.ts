import { NextRequest, NextResponse } from "next/server";
import { screenStocks, type ScreenerParams } from "@/lib/fmp";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);

  const params: ScreenerParams = {
    sector: searchParams.get("sector") || undefined,
    industry: searchParams.get("industry") || undefined,
    exchange: searchParams.get("exchange") || undefined,
    marketCapMoreThan: searchParams.get("marketCapMoreThan")
      ? Number(searchParams.get("marketCapMoreThan"))
      : undefined,
    marketCapLowerThan: searchParams.get("marketCapLowerThan")
      ? Number(searchParams.get("marketCapLowerThan"))
      : undefined,
    priceMoreThan: searchParams.get("priceMoreThan")
      ? Number(searchParams.get("priceMoreThan"))
      : undefined,
    priceLowerThan: searchParams.get("priceLowerThan")
      ? Number(searchParams.get("priceLowerThan"))
      : undefined,
    limit: 50,
  };

  try {
    const results = await screenStocks(params);
    return NextResponse.json({ results });
  } catch (error) {
    console.error("Screener error:", error);
    return NextResponse.json({ error: "Screener failed" }, { status: 500 });
  }
}
