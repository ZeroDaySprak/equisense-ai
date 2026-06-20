import Navbar from "@/components/layout/Navbar";
import Hero from "@/components/layout/Hero";
import MarketOverview from "@/components/layout/MarketOverview";
import Footer from "@/components/layout/Footer";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-bg-primary">
      <Navbar />
      <Hero />
      <MarketOverview />
      <Footer />
    </main>
  );
}
