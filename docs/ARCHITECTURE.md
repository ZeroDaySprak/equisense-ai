# Production Architecture — EquiSense AI

## System Overview

```
                                   ┌─────────────────────────┐
                                   │        Browser           │
                                   │  (React 19 / Next.js 15)  │
                                   └────────────┬─────────────┘
                                                │ HTTPS
                                                ▼
                                   ┌─────────────────────────┐
                                   │   Vercel Edge Network    │
                                   │  (Next.js App Router SSR) │
                                   └────────────┬─────────────┘
                                                │
                  ┌─────────────────────────────┼─────────────────────────────┐
                  ▼                             ▼                             ▼
      ┌───────────────────────┐    ┌───────────────────────┐    ┌───────────────────────┐
      │   API Routes Layer     │    │   API Routes Layer     │    │   API Routes Layer     │
      │  /api/quote             │    │  /api/thesis             │    │  /api/ai-chat            │
      │  /api/financials         │    │  /api/generate-report     │    │  /api/compare             │
      │  /api/historical         │    │                          │    │                          │
      │  /api/search              │    └────────────┬─────────────┘    └────────────┬─────────────┘
      │  /api/news                 │                │                              │
      │  /api/screener              │                │                              │
      │  /api/market                 │                │                              │
      └────────────┬─────────────┘                │                              │
                  │                              │                              │
                  ▼                              ▼                              ▼
      ┌───────────────────────┐    ┌───────────────────────┐    ┌───────────────────────┐
      │  Financial Modeling     │    │   Anthropic Claude       │    │   Anthropic Claude       │
      │  Prep (FMP) API           │    │   API (claude-sonnet-4-6)  │    │   API (chat completion)   │
      │                          │    │                          │    │                          │
      │  • Quotes & Profiles      │    │  • Investment Thesis      │    │  • Conversational         │
      │  • Income/Balance/CF       │    │    Generation              │    │    Equity Research        │
      │  • Historical Prices       │    │  • Research Report          │    │                          │
      │  • News                    │    │    Generation                │    │                          │
      │  • Screener                │    │                              │    │                          │
      └───────────────────────┘    └───────────────────────┘    └───────────────────────┘

                  │
                  ▼ (optional)
      ┌─────────────────────────────────────────────────────────┐
      │                  Supabase (PostgreSQL)                    │
      │  • Auth (email + Google OAuth)                              │
      │  • Watchlists, Portfolio Holdings                            │
      │  • Saved Research Reports & Investment Thesis (history)       │
      │  • Row Level Security (RLS) enforced per-user                  │
      └─────────────────────────────────────────────────────────┘
```

## Data Flow — Stock Page Load

1. User navigates to `/stock/AAPL`
2. `StockPageClient` fires parallel `fetch()` calls to:
   - `/api/quote?ticker=AAPL` → FMP `quote/` + `profile/` endpoints
   - `/api/financials?ticker=AAPL&period=annual` → FMP income/balance/cashflow/key-metrics endpoints
3. Both responses populate React state; tabs (`Overview`, `Financials`, etc.) render from this shared state
4. Switching to the **Thesis** or **Research** tab triggers a *separate* request to `/api/thesis` or `/api/generate-report`, which:
   - Re-fetches fresh FMP data server-side (quote, profile, income statements, key metrics)
   - Constructs a structured prompt with real financial figures
   - Calls Claude (`claude-sonnet-4-6`) requesting strict JSON output
   - Parses and returns typed `InvestmentThesis` / `ResearchReport` objects
5. **AI Chat** tab sends conversation history to `/api/ai-chat`, which forwards to Claude with a system prompt establishing the analyst persona

## Caching Strategy

- **In-memory cache** (`src/lib/fmp.ts`) — 5 minute TTL per unique FMP request URL, reduces redundant calls within the free-tier rate limit
- **Next.js fetch cache** — `next: { revalidate: 300 }` on FMP fetches for additional ISR-style caching at the edge
- **No caching** on AI-generated content (thesis/report/chat) — always fresh, since financial conclusions should reflect current data

## Security Notes

- `ANTHROPIC_API_KEY` and `FMP_API_KEY` are **server-only** environment variables — never exposed to the client (no `NEXT_PUBLIC_` prefix)
- All AI and financial data calls happen in Next.js **API routes** (server-side), not directly from the browser
- Supabase RLS policies ensure users can only read/write their own watchlists, thesis history, and portfolio data
- `SUPABASE_SERVICE_ROLE_KEY` (if used for admin operations) must stay server-side only

## Scaling Considerations

| Concern | Current Approach | Production Recommendation |
|---|---|---|
| FMP rate limits | In-memory 5-min cache | Move to Redis/Upstash for shared cache across serverless instances |
| Claude API costs | On-demand generation | Cache generated thesis/reports in Supabase with a "regenerate" button instead of auto-refetch |
| Cold starts | Vercel serverless functions | Consider Vercel Edge Functions for simple read-only routes (`/api/quote`) |
| Concurrent screener queries | Direct FMP passthrough | Pre-aggregate popular screens into a materialized view in Supabase, refreshed on a cron |
| News deduplication | None | Add a `news` table dedup job (by URL) if persisting articles |
