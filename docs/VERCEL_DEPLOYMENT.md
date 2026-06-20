# Vercel Deployment Guide — EquiSense AI

## 1. Push to GitHub

\`\`\`bash
git init
git add .
git commit -m "Initial commit: EquiSense AI"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/equisense-ai.git
git push -u origin main
\`\`\`

## 2. Import to Vercel

1. Go to [vercel.com/new](https://vercel.com/new)
2. Click **Import Git Repository** and select your repo
3. Vercel auto-detects **Next.js 15** — no build config changes needed
4. Framework Preset: `Next.js`
5. Build Command: `next build` (default)
6. Output Directory: `.next` (default)

## 3. Add Environment Variables

In the Vercel import screen (or later under **Project → Settings → Environment Variables**), add:

| Key | Value | Required |
|---|---|---|
| `FMP_API_KEY` | Your Financial Modeling Prep key | ✅ Yes |
| `ANTHROPIC_API_KEY` | Your Anthropic API key | ✅ Yes |
| `ALPHA_VANTAGE_KEY` | Backup data source key | Optional |
| `POLYGON_API_KEY` | Real-time data key | Optional |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | Optional |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key | Optional |

Apply these to **Production**, **Preview**, and **Development** environments.

## 4. Deploy

Click **Deploy**. Vercel will:
1. Run `npm install`
2. Run `next build`
3. Deploy to a `*.vercel.app` URL

## 5. Custom Domain (Optional)

Under **Project → Settings → Domains**, add your custom domain and follow the DNS instructions (CNAME or A record).

## 6. Verify Deployment

Once deployed, test these flows:
- [ ] Landing page loads with market overview
- [ ] Search for "AAPL" → navigates to `/stock/AAPL`
- [ ] Stock page Overview tab shows real price/metrics
- [ ] Financials tab loads income statement data
- [ ] Thesis tab generates an AI investment thesis (tests `ANTHROPIC_API_KEY`)
- [ ] Screener returns results
- [ ] Compare two tickers works
- [ ] AI Analyst chat responds

## 7. Monitoring

- **Vercel Analytics**: Enable under Project → Analytics for traffic insights
- **Function Logs**: Project → Logs to debug API route errors (e.g. FMP rate limits, Anthropic errors)
- **Edge/Serverless Function Duration**: AI report generation can take 10-20s — ensure your Vercel plan supports the function timeout (Hobby: 10s default, may need Pro plan with extended timeout for `generate-report` route)

> **Important**: If you're on the Vercel Hobby plan, the default serverless function timeout (10s) may be too short for research report generation. Either upgrade to Pro (60s timeout) or reduce `max_tokens` in `src/lib/anthropic.ts`.

## 8. Redeploying After Changes

Every push to `main` triggers an automatic redeployment. For preview deployments, push to any other branch or open a PR.
