# EquiSense AI

**Institutional Research. AI Generated.**

The Bloomberg Terminal for retail investors — combining real-time financial data, institutional-grade AI research reports, and investment thesis generation into a single platform.

![Theme](https://img.shields.io/badge/theme-Cherry%20Cola%20%2F%20Hibiscus%20Tonic-7C0116)
![Next.js](https://img.shields.io/badge/Next.js-15-black)
![React](https://img.shields.io/badge/React-19-blue)

---

## ✨ Features

- **Stock Pages** — Overview, Financials, Research, Thesis, News, AI Chat tabs for any ticker
- **AI Investment Thesis** — Bull/Base/Bear case generation with confidence scoring, powered by Claude
- **AI Research Reports** — Full institutional research reports (Executive Summary, SWOT, Risks, Catalysts)
- **Stock Screener** — Filter by sector, exchange, market cap, price
- **Compare Tool** — Head-to-head comparison of 2–5 stocks with AI verdict
- **Sector Intelligence** — Sector-level analytics with AI summaries
- **AI Analyst Chat** — Open-ended conversational equity research
- **Watchlists** — Track your favorite stocks
- **Real Financial Data** — Powered by Financial Modeling Prep (FMP) API — no mock data

---

## 🎨 Design System

This build uses the **Cherry Cola / Hibiscus Tonic** color palette (recolored from the original Bloomberg-teal V1 design per Figma spec):

| Token | Hex | Usage |
|---|---|---|
| Cherry Cola | `#7C0116` | Primary brand, buttons, accents |
| Hibiscus Tonic | `#E0A4B0` | Secondary accent, highlights, AI branding |
| Background | `#0A0608` | Page background |
| Card | `#1E1217` | Card surfaces |
| Success | `#2DD4A8` | Positive change, BUY |
| Danger | `#FF4D6D` | Negative change, SELL |
| Warning | `#E0A430` | HOLD, neutral signals |

Fonts: **Inter** (UI), **IBM Plex Mono** (numeric data)

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router) + React 19 + TypeScript |
| Styling | Tailwind CSS 3 |
| Charts | Recharts |
| State | Zustand (persisted) |
| AI | Anthropic Claude API (`claude-sonnet-4-6`) |
| Financial Data | Financial Modeling Prep (FMP) API |
| Database | Supabase PostgreSQL (optional, for persistence) |
| Auth | Supabase Auth (optional) |
| Icons | Lucide React |

---

## 🚀 Quick Start

### 1. Install dependencies

\`\`\`bash
npm install
\`\`\`

### 2. Set up environment variables

Copy `.env.local.example` to `.env.local`:

\`\`\`bash
cp .env.local.example .env.local
\`\`\`

Fill in your API keys (see [API Keys](#-api-keys) section below).

### 3. Run the development server

\`\`\`bash
npm run dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000).

That's it — the app runs with **zero code changes** once your `.env.local` is configured.

---

## 🔑 API Keys

### Required

**Financial Modeling Prep (FMP)** — primary market data source
1. Sign up at [financialmodelingprep.com/developer/docs](https://financialmodelingprep.com/developer/docs)
2. Free tier gives 250 requests/day — enough for development
3. Add to `.env.local`: `FMP_API_KEY=your_key_here`

**Anthropic Claude** — AI research engine
1. Sign up at [console.anthropic.com](https://console.anthropic.com)
2. Generate an API key
3. Add to `.env.local`: `ANTHROPIC_API_KEY=your_key_here`

### Optional

- **Alpha Vantage** — backup data source: [alphavantage.co](https://www.alphavantage.co/support/#api-key)
- **Polygon.io** — real-time data: [polygon.io](https://polygon.io)
- **Supabase** — for persistent watchlists, saved research, and auth: [supabase.com](https://supabase.com)

> Without `FMP_API_KEY`, the app falls back to FMP's `demo` key, which only works for a small set of demo tickers (AAPL, etc.) and is rate-limited. Get your own free key for full ticker coverage.

---

## 📁 Project Structure

\`\`\`
equisense/
├── src/
│   ├── app/                      # Next.js App Router pages & API routes
│   │   ├── api/
│   │   │   ├── quote/            # Stock quote + profile
│   │   │   ├── financials/       # Income/balance/cashflow statements
│   │   │   ├── historical/       # Historical price data
│   │   │   ├── search/           # Ticker search
│   │   │   ├── news/             # Stock news feed
│   │   │   ├── thesis/           # AI investment thesis generator
│   │   │   ├── generate-report/  # AI research report generator
│   │   │   ├── ai-chat/          # AI analyst chat
│   │   │   ├── compare/          # Stock comparison + AI verdict
│   │   │   ├── screener/         # Stock screener
│   │   │   └── market/           # Market indices & sector performance
│   │   ├── stock/[ticker]/       # Stock detail page
│   │   ├── sector/[sector]/      # Sector intelligence page
│   │   ├── screener/             # Screener page
│   │   ├── compare/               # Compare page
│   │   ├── ai/                    # AI Analyst chat page
│   │   ├── watchlist/             # Watchlist page
│   │   ├── layout.tsx
│   │   └── page.tsx                # Landing page
│   ├── components/
│   │   ├── layout/                # Navbar, Hero, Footer, MarketOverview
│   │   ├── stock/                  # Stock page tabs (Overview, Financials, etc.)
│   │   ├── charts/                 # PriceChart, FinancialChart
│   │   ├── screener/
│   │   ├── compare/
│   │   ├── sector/
│   │   ├── ai/
│   │   ├── watchlist/
│   │   └── ui/                     # ConfidenceRing, MetricCard, ScoreBar, etc.
│   ├── lib/
│   │   ├── fmp.ts                  # Financial Modeling Prep API client
│   │   ├── anthropic.ts            # Claude AI client (thesis, reports, chat)
│   │   ├── store.ts                # Zustand stores
│   │   └── utils.ts                # Formatting helpers
│   ├── types/
│   │   └── index.ts                 # All TypeScript types
│   └── styles/
│       └── globals.css              # Cherry Cola / Hibiscus Tonic theme
├── supabase/
│   └── schema.sql                   # Full database schema
├── .env.local.example
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── next.config.ts
\`\`\`

---

## 🗄 Database Setup (Optional)

If you want persistent watchlists, saved research reports, and auth:

1. Create a project at [supabase.com](https://supabase.com)
2. Go to SQL Editor → paste contents of `supabase/schema.sql` → Run
3. Copy your project URL and anon key into `.env.local`
4. Enable Google OAuth under Authentication → Providers (optional)

Without Supabase configured, watchlists persist locally via browser storage (Zustand persist), and research/thesis generation works statelessly (not saved between sessions).

---

## 🧪 Testing Strategy

\`\`\`bash
# Type checking
npm run type-check

# Linting
npm run lint
\`\`\`

Recommended additions for production:
- **Unit tests**: Jest + React Testing Library for components and `lib/` utilities
- **API tests**: Test each route handler with mocked FMP/Anthropic responses
- **E2E tests**: Playwright for critical flows (search → stock page → thesis generation)
- **Visual regression**: Chromatic or Percy for the Cherry Cola theme consistency

---

## ☁️ Deployment (Vercel)

1. Push this repo to GitHub
2. Import the repo at [vercel.com/new](https://vercel.com/new)
3. Add environment variables in Project Settings → Environment Variables:
   - `FMP_API_KEY`
   - `ANTHROPIC_API_KEY`
   - (optional) `ALPHA_VANTAGE_KEY`, `POLYGON_API_KEY`, Supabase keys
4. Deploy — Vercel auto-detects Next.js 15

---

## 📝 Notes on Data

- All data is fetched live from FMP and Claude — **no mock data, no hardcoded values, no fake charts**
- FMP free tier has rate limits (250 req/day); responses are cached in-memory for 5 minutes to reduce calls
- AI thesis and research reports are generated fresh on each request (not cached) since they're meant to reflect current data
- For India market coverage (NSE/BSE), FMP supports `.NS` suffix tickers (e.g. `RELIANCE.NS`, `TCS.NS`)

---

## ⚠️ Disclaimer

EquiSense AI is for informational and educational purposes only. Nothing on this platform constitutes investment advice. Always do your own research and consult a licensed financial advisor before making investment decisions.

---

## 📄 License

MIT
