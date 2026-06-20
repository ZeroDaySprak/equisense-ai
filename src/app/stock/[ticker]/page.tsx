import StockPageClient from "@/components/stock/StockPageClient";

export default async function StockPage({
  params,
}: {
  params: Promise<{ ticker: string }>;
}) {
  const { ticker } = await params;
  return <StockPageClient ticker={ticker.toUpperCase()} />;
}
