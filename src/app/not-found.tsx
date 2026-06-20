import Link from "next/link";
import { TrendingDown } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-bg-primary px-4 text-center">
      <TrendingDown className="mb-4 h-10 w-10 text-cherry-600" />
      <h1 className="text-2xl font-bold text-text-primary">404 — Page Not Found</h1>
      <p className="mt-2 max-w-sm text-sm text-text-muted">
        The page you're looking for doesn't exist or may have moved.
      </p>
      <Link href="/" className="btn-primary mt-6">
        Back to Home
      </Link>
    </main>
  );
}
