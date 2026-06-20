# Supabase Setup Guide — EquiSense AI

Supabase is **optional**. The app runs fully without it — watchlists persist in browser local storage, and AI thesis/research reports generate statelessly. Set up Supabase if you want:

- Persistent watchlists across devices
- Saved research reports & investment thesis history
- User accounts (email + Google login)
- Portfolio holdings tracking
- Saved screener presets

---

## 1. Create a Project

1. Go to [supabase.com](https://supabase.com) → **New Project**
2. Choose an organization, name it `equisense-ai`, set a database password (save it somewhere safe)
3. Pick the region closest to your users
4. Wait ~2 minutes for provisioning

## 2. Run the Schema

1. Open your project → **SQL Editor** → **New Query**
2. Copy the entire contents of [`supabase/schema.sql`](../supabase/schema.sql) from this repo
3. Paste into the editor and click **Run**
4. You should see "Success. No rows returned" — this creates all tables, indexes, RLS policies, and seed data (11 sectors)

### What gets created

| Table | Purpose |
|---|---|
| `profiles` | User profile data (auto-created on signup via trigger) |
| `stocks` | Master ticker reference table |
| `stock_prices` | Historical OHLCV data |
| `financials` | Income statement / balance sheet / cash flow (JSONB) |
| `ratios` | Key financial ratios snapshot |
| `ownership` | Institutional & insider holdings |
| `news` | Cached news articles |
| `sectors` / `industries` | Reference taxonomy (pre-seeded) |
| `research_reports` | AI-generated research reports (per user) |
| `investment_thesis` | AI-generated thesis (per user) |
| `comparisons` | Saved stock comparisons |
| `watchlists` / `watchlist_items` | User watchlists |
| `ai_chats` | AI analyst conversation history |
| `portfolio_holdings` | User's tracked portfolio |
| `saved_screens` | Saved screener filter presets |

All user-owned tables have **Row Level Security (RLS)** enabled — users can only see/edit their own rows.

## 3. Get Your API Keys

1. Go to **Project Settings → API**
2. Copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role key** (server-only, never expose client-side) → `SUPABASE_SERVICE_ROLE_KEY`

Add these to your `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
```

## 4. Enable Google Login (Optional)

1. **Authentication → Providers → Google** → toggle on
2. Create OAuth credentials at [Google Cloud Console](https://console.cloud.google.com/apis/credentials):
   - Application type: **Web application**
   - Authorized redirect URI: `https://<your-project-ref>.supabase.co/auth/v1/callback`
3. Paste the **Client ID** and **Client Secret** into the Supabase provider settings
4. Save

## 5. Install the Supabase Client (when wiring up persistence)

```bash
npm install @supabase/supabase-js @supabase/ssr
```

Create `src/lib/supabase.ts`:

```ts
import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
```

For server components / API routes, use `createServerClient` from `@supabase/ssr` with cookie handling per the [official Next.js guide](https://supabase.com/docs/guides/auth/server-side/nextjs).

## 6. Verify RLS Policies

Test in the SQL Editor as an authenticated user, or check **Authentication → Policies** in the dashboard to confirm each table shows the expected policies (e.g. "Users can manage own watchlists").

## 7. Connection Pooling (Production)

For serverless deployments (Vercel), use the **Connection Pooler** (Transaction mode) connection string found under **Project Settings → Database → Connection Pooling**, instead of the direct connection string, to avoid exhausting Postgres connections.

---

## Troubleshooting

| Issue | Fix |
|---|---|
| "permission denied for table X" | RLS policy missing or `auth.uid()` doesn't match — check you're authenticated |
| Trigger `on_auth_user_created` not firing | Re-run the trigger creation block from `schema.sql` |
| Slow queries on `financials.data` | The GIN index on the JSONB column should cover most filters — check `explain analyze` |
