import { NextResponse } from "next/server";
import { getMarketIndices, getSectorPerformance } from "@/lib/fmp";

export async function GET() {
  try {
    const [indices, sectors] = await Promise.all([
      getMarketIndices(),
      getSectorPerformance(),
    ]);
    return NextResponse.json({ indices, sectors });
  } catch (error) {
    console.error("Market data error:", error);
    return NextResponse.json({ indices: [], sectors: [] }, { status: 500 });
  }
}
