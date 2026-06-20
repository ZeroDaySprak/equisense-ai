"use client";

import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-bg-primary px-4 text-center">
      <AlertTriangle className="mb-4 h-10 w-10 text-danger" />
      <h1 className="text-xl font-bold text-text-primary">Something went wrong</h1>
      <p className="mt-2 max-w-md text-sm text-text-muted">{error.message}</p>
      <button onClick={reset} className="btn-primary mt-6">
        Try Again
      </button>
    </main>
  );
}
