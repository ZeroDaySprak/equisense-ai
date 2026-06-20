-- ============================================================
-- EQUISENSE AI — SUPABASE POSTGRESQL SCHEMA
-- ============================================================
-- Run this in the Supabase SQL Editor to set up the full schema.

-- Enable extensions
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- ============================================================
-- PROFILES (extends Supabase auth.users)
-- ============================================================
create table public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  email text unique not null,
  full_name text,
  avatar_url text,
  plan text default 'free' check (plan in ('free', 'pro', 'institutional')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- SECTORS & INDUSTRIES (reference tables)
-- ============================================================
create table public.sectors (
  id serial primary key,
  name text unique not null,
  slug text unique not null,
  description text,
  created_at timestamptz default now()
);

create table public.industries (
  id serial primary key,
  sector_id integer references public.sectors(id) on delete cascade,
  name text not null,
  slug text not null,
  created_at timestamptz default now(),
  unique(sector_id, slug)
);

create index idx_industries_sector on public.industries(sector_id);

-- ============================================================
-- STOCKS (master ticker table)
-- ============================================================
create table public.stocks (
  id uuid default uuid_generate_v4() primary key,
  ticker text unique not null,
  company_name text not null,
  exchange text not null check (exchange in ('NASDAQ', 'NYSE', 'AMEX', 'NSE', 'BSE')),
  sector_id integer references public.sectors(id),
  industry_id integer references public.industries(id),
  country text,
  currency text default 'USD',
  market_cap numeric,
  description text,
  website text,
  ceo text,
  employees integer,
  ipo_date date,
  logo_url text,
  is_etf boolean default false,
  is_active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index idx_stocks_ticker on public.stocks(ticker);
create index idx_stocks_exchange on public.stocks(exchange);
create index idx_stocks_sector on public.stocks(sector_id);
create index idx_stocks_market_cap on public.stocks(market_cap desc);

alter table public.stocks enable row level security;
create policy "Stocks are viewable by everyone"
  on public.stocks for select using (true);

-- ============================================================
-- STOCK PRICES (historical OHLCV data)
-- ============================================================
create table public.stock_prices (
  id bigserial primary key,
  stock_id uuid references public.stocks(id) on delete cascade,
  ticker text not null,
  date date not null,
  open numeric,
  high numeric,
  low numeric,
  close numeric not null,
  adj_close numeric,
  volume bigint,
  created_at timestamptz default now(),
  unique(stock_id, date)
);

create index idx_prices_stock_date on public.stock_prices(stock_id, date desc);
create index idx_prices_ticker on public.stock_prices(ticker);

alter table public.stock_prices enable row level security;
create policy "Stock prices are viewable by everyone"
  on public.stock_prices for select using (true);

-- ============================================================
-- FINANCIALS (income statement, balance sheet, cash flow)
-- ============================================================
create table public.financials (
  id uuid default uuid_generate_v4() primary key,
  stock_id uuid references public.stocks(id) on delete cascade,
  ticker text not null,
  period text not null check (period in ('annual', 'quarter')),
  fiscal_year text not null,
  fiscal_date date not null,
  statement_type text not null check (statement_type in ('income', 'balance', 'cashflow')),
  data jsonb not null,
  created_at timestamptz default now(),
  unique(stock_id, period, fiscal_year, statement_type)
);

create index idx_financials_stock on public.financials(stock_id);
create index idx_financials_type on public.financials(statement_type);
create index idx_financials_data on public.financials using gin (data);

alter table public.financials enable row level security;
create policy "Financials are viewable by everyone"
  on public.financials for select using (true);

-- ============================================================
-- RATIOS (key metrics / ratios snapshot)
-- ============================================================
create table public.ratios (
  id uuid default uuid_generate_v4() primary key,
  stock_id uuid references public.stocks(id) on delete cascade,
  ticker text not null,
  period text not null,
  fiscal_year text not null,
  pe_ratio numeric,
  pb_ratio numeric,
  ev_ebitda numeric,
  roe numeric,
  roic numeric,
  debt_to_equity numeric,
  current_ratio numeric,
  fcf_yield numeric,
  dividend_yield numeric,
  gross_margin numeric,
  net_margin numeric,
  created_at timestamptz default now(),
  unique(stock_id, period, fiscal_year)
);

create index idx_ratios_stock on public.ratios(stock_id);

alter table public.ratios enable row level security;
create policy "Ratios are viewable by everyone"
  on public.ratios for select using (true);

-- ============================================================
-- OWNERSHIP (institutional / insider holdings)
-- ============================================================
create table public.ownership (
  id uuid default uuid_generate_v4() primary key,
  stock_id uuid references public.stocks(id) on delete cascade,
  ticker text not null,
  holder_name text not null,
  holder_type text check (holder_type in ('institutional', 'insider', 'mutual_fund', 'promoter')),
  shares_held bigint,
  percent_held numeric,
  value_held numeric,
  filing_date date,
  created_at timestamptz default now()
);

create index idx_ownership_stock on public.ownership(stock_id);

alter table public.ownership enable row level security;
create policy "Ownership data is viewable by everyone"
  on public.ownership for select using (true);

-- ============================================================
-- NEWS
-- ============================================================
create table public.news (
  id uuid default uuid_generate_v4() primary key,
  stock_id uuid references public.stocks(id) on delete cascade,
  ticker text not null,
  title text not null,
  summary text,
  url text not null,
  source text,
  image_url text,
  sentiment text check (sentiment in ('Positive', 'Negative', 'Neutral')),
  published_at timestamptz not null,
  created_at timestamptz default now()
);

create index idx_news_stock on public.news(stock_id);
create index idx_news_published on public.news(published_at desc);

alter table public.news enable row level security;
create policy "News is viewable by everyone"
  on public.news for select using (true);

-- ============================================================
-- RESEARCH REPORTS (AI generated)
-- ============================================================
create table public.research_reports (
  id uuid default uuid_generate_v4() primary key,
  stock_id uuid references public.stocks(id) on delete cascade,
  ticker text not null,
  user_id uuid references auth.users(id) on delete cascade,
  sections jsonb not null,
  model_used text default 'claude-sonnet-4-6',
  created_at timestamptz default now()
);

create index idx_research_stock on public.research_reports(stock_id);
create index idx_research_user on public.research_reports(user_id);

alter table public.research_reports enable row level security;
create policy "Users can view own research reports"
  on public.research_reports for select using (auth.uid() = user_id);
create policy "Users can create research reports"
  on public.research_reports for insert with check (auth.uid() = user_id);

-- ============================================================
-- INVESTMENT THESIS (AI generated)
-- ============================================================
create table public.investment_thesis (
  id uuid default uuid_generate_v4() primary key,
  stock_id uuid references public.stocks(id) on delete cascade,
  ticker text not null,
  user_id uuid references auth.users(id) on delete cascade,
  recommendation text check (recommendation in ('BUY', 'HOLD', 'SELL')),
  confidence_score integer check (confidence_score between 0 and 100),
  current_price numeric,
  bull_target numeric,
  base_target numeric,
  bear_target numeric,
  data jsonb not null,
  model_used text default 'claude-sonnet-4-6',
  created_at timestamptz default now()
);

create index idx_thesis_stock on public.investment_thesis(stock_id);
create index idx_thesis_user on public.investment_thesis(user_id);

alter table public.investment_thesis enable row level security;
create policy "Users can view own thesis"
  on public.investment_thesis for select using (auth.uid() = user_id);
create policy "Users can create thesis"
  on public.investment_thesis for insert with check (auth.uid() = user_id);

-- ============================================================
-- COMPARISONS
-- ============================================================
create table public.comparisons (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users(id) on delete cascade,
  tickers text[] not null,
  winners jsonb,
  ai_verdict text,
  created_at timestamptz default now()
);

create index idx_comparisons_user on public.comparisons(user_id);

alter table public.comparisons enable row level security;
create policy "Users can view own comparisons"
  on public.comparisons for select using (auth.uid() = user_id);
create policy "Users can create comparisons"
  on public.comparisons for insert with check (auth.uid() = user_id);

-- ============================================================
-- WATCHLISTS
-- ============================================================
create table public.watchlists (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null default 'My Watchlist',
  is_default boolean default false,
  created_at timestamptz default now()
);

create index idx_watchlists_user on public.watchlists(user_id);

alter table public.watchlists enable row level security;
create policy "Users can manage own watchlists"
  on public.watchlists for all using (auth.uid() = user_id);

create table public.watchlist_items (
  id uuid default uuid_generate_v4() primary key,
  watchlist_id uuid references public.watchlists(id) on delete cascade not null,
  stock_id uuid references public.stocks(id) on delete cascade not null,
  ticker text not null,
  notes text,
  price_alert_above numeric,
  price_alert_below numeric,
  added_at timestamptz default now(),
  unique(watchlist_id, stock_id)
);

create index idx_watchlist_items_watchlist on public.watchlist_items(watchlist_id);

alter table public.watchlist_items enable row level security;
create policy "Users can manage own watchlist items"
  on public.watchlist_items for all using (
    auth.uid() = (select user_id from public.watchlists where id = watchlist_id)
  );

-- ============================================================
-- AI CHATS (conversation history)
-- ============================================================
create table public.ai_chats (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  ticker text,
  title text,
  messages jsonb not null default '[]'::jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index idx_ai_chats_user on public.ai_chats(user_id);

alter table public.ai_chats enable row level security;
create policy "Users can manage own ai chats"
  on public.ai_chats for all using (auth.uid() = user_id);

-- ============================================================
-- PORTFOLIO HOLDINGS
-- ============================================================
create table public.portfolio_holdings (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  stock_id uuid references public.stocks(id) on delete cascade not null,
  ticker text not null,
  shares numeric not null,
  avg_buy_price numeric not null,
  purchase_date date,
  created_at timestamptz default now()
);

create index idx_portfolio_user on public.portfolio_holdings(user_id);

alter table public.portfolio_holdings enable row level security;
create policy "Users can manage own holdings"
  on public.portfolio_holdings for all using (auth.uid() = user_id);

-- ============================================================
-- SAVED SCREENS
-- ============================================================
create table public.saved_screens (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  filters jsonb not null,
  created_at timestamptz default now()
);

create index idx_saved_screens_user on public.saved_screens(user_id);

alter table public.saved_screens enable row level security;
create policy "Users can manage own saved screens"
  on public.saved_screens for all using (auth.uid() = user_id);

-- ============================================================
-- SEED DATA — SECTORS
-- ============================================================
insert into public.sectors (name, slug, description) values
  ('Technology', 'technology', 'Software, hardware, and IT services companies'),
  ('Healthcare', 'healthcare', 'Pharmaceuticals, biotech, and medical devices'),
  ('Financial Services', 'financial-services', 'Banks, insurance, and asset management'),
  ('Energy', 'energy', 'Oil, gas, and renewable energy companies'),
  ('Consumer Cyclical', 'consumer-cyclical', 'Retail, automotive, and discretionary spending'),
  ('Consumer Defensive', 'consumer-defensive', 'FMCG, food, and household staples'),
  ('Industrials', 'industrials', 'Manufacturing, aerospace, and construction'),
  ('Communication Services', 'communication-services', 'Telecom and media companies'),
  ('Basic Materials', 'basic-materials', 'Chemicals, metals, and mining'),
  ('Real Estate', 'real-estate', 'REITs and property development'),
  ('Utilities', 'utilities', 'Electric, gas, and water utilities')
on conflict (slug) do nothing;

-- ============================================================
-- UPDATED_AT TRIGGER FUNCTION
-- ============================================================
create or replace function public.update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger set_updated_at_profiles
  before update on public.profiles
  for each row execute procedure public.update_updated_at();

create trigger set_updated_at_stocks
  before update on public.stocks
  for each row execute procedure public.update_updated_at();

create trigger set_updated_at_ai_chats
  before update on public.ai_chats
  for each row execute procedure public.update_updated_at();
