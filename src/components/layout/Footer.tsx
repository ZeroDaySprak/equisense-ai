import Link from "next/link";
import { TrendingUp } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-bg-border bg-bg-secondary px-4 py-8 lg:px-6">
      <div className="mx-auto max-w-screen-2xl">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-cherry-700">
              <TrendingUp className="h-3.5 w-3.5 text-hibiscus-200" />
            </div>
            <span className="text-xs font-semibold text-text-secondary">
              EquiSense<span className="text-hibiscus">.</span>ai
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-text-muted">
            <Link href="/screener" className="hover:text-text-primary">Screener</Link>
            <Link href="/compare" className="hover:text-text-primary">Compare</Link>
            <Link href="/ai" className="hover:text-text-primary">AI Analyst</Link>
            <Link href="/sector/technology" className="hover:text-text-primary">Sectors</Link>
          </div>

          <p className="text-[11px] text-text-faint">
            © {new Date().getFullYear()} EquiSense AI. For informational purposes only — not investment advice.
          </p>
        </div>
      </div>
    </footer>
  );
}
