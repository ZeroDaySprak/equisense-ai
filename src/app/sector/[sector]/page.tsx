import SectorClient from "@/components/sector/SectorClient";

export default async function SectorPage({
  params,
}: {
  params: Promise<{ sector: string }>;
}) {
  const { sector } = await params;
  return <SectorClient sector={sector.toLowerCase()} />;
}
