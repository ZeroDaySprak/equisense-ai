import { NextRequest, NextResponse } from "next/server";
import { getStockNews } from "@/lib/fmp";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const ticker = searchParams.get("ticker");

  if (!ticker) {
    return NextResponse.json({ error: "Ticker is required" }, { status: 400 });
  }

  try {
    const news = await getStockNews(ticker, 15);
    return NextResponse.json({ news });
  } catch (error) {
    console.error("News error:", error);
    return NextResponse.json({ error: "Failed to fetch news" }, { status: 500 });
  }
}
