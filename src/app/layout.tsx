import type { Metadata } from "next";
import "@/styles/globals.css";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "EquiSense AI — Institutional Research, AI Generated",
  description:
    "The Bloomberg Terminal for retail investors. AI-powered equity research combining deep financial analysis with institutional-grade reports.",
  keywords: "equity research, stock analysis, AI analyst, investment thesis, financial data",
  openGraph: {
    title: "EquiSense AI",
    description: "Institutional Research, AI Generated",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=IBM+Plex+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-bg-primary text-text-primary antialiased">
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: "#1E1217",
              color: "#F5E8EC",
              border: "1px solid #2D1820",
              borderRadius: "8px",
              fontSize: "13px",
            },
            success: {
              iconTheme: { primary: "#2DD4A8", secondary: "#1E1217" },
            },
            error: {
              iconTheme: { primary: "#FF4D6D", secondary: "#1E1217" },
            },
          }}
        />
      </body>
    </html>
  );
}
