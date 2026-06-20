"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, TrendingUp, Menu, X } from "lucide-react";
import { cn, debounce } from "@/lib/utils";
import type { SearchResult } from "@/types";

export default function Navbar() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/screener", label: "Screener" },
    { href: "/compare", label: "Compare" },
    { href: "/sector/technology", label: "Sectors" },
    { href: "/ai", label: "AI Analyst" },
  ];

  const doSearch = debounce(async (q: string) => {
    if (q.length < 1) { setResults([]); return; }
    setLoading(true);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      setResults(data.results ?? []);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, 300);

  useEffect(() => {
    doSearch(query);
  }, [query]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        !inputRef.current?.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  function handleSelect(symbol: string) {
    setQuery("");
    setResults([]);
    setOpen(false);
    router.push(`/stock/${symbol}`);
  }

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-bg-border bg-bg-secondary/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-screen-2xl items-center gap-4 px-4 lg:px-6">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-cherry-700 shadow-cherry">
            <TrendingUp className="h-4 w-4 text-hibiscus-200" />
          </div>
          <span className="text-sm font-bold tracking-tight">
            <span className="text-text-primary">EquiSense</span>
            <span className="text-hibiscus">.</span>
            <span className="text-cherry-400">ai</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden items-center gap-1 lg:flex">
          {navLinks.map((l) => (
            <Link key={l.href} href={l.href} className="nav-link text-xs">
              {l.label}
            </Link>
          ))}
        </div>

        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-faint" />
            <input
              ref={inputRef}
              type="text"
              placeholder="Search ticker — AAPL, NVDA, TCS..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setOpen(true);
              }}
              onFocus={() => setOpen(true)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && results.length > 0) {
                  handleSelect(results[0].symbol);
                }
              }}
              className="input-base h-8 pl-8 pr-3 text-xs"
            />
            {loading && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <div className="h-3 w-3 animate-spin rounded-full border border-cherry-700 border-t-transparent" />
              </div>
            )}
          </div>

          {/* Dropdown */}
          {open && results.length > 0 && (
            <div
              ref={dropdownRef}
              className="absolute top-full mt-1 w-full rounded-lg border border-bg-border bg-bg-card shadow-card"
            >
              {results.slice(0, 8).map((r) => (
                <button
                  key={r.symbol}
                  onClick={() => handleSelect(r.symbol)}
                  className="flex w-full items-center justify-between px-3 py-2.5 text-left transition-colors hover:bg-bg-hover first:rounded-t-lg last:rounded-b-lg"
                >
                  <div>
                    <span className="text-xs font-semibold text-hibiscus">{r.symbol}</span>
                    <span className="ml-2 text-xs text-text-secondary line-clamp-1">
                      {r.name}
                    </span>
                  </div>
                  <span className="text-[10px] text-text-faint">{r.exchangeShortName}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right actions */}
        <div className="ml-auto flex items-center gap-2">
          <Link href="/ai" className="hidden btn-primary py-1.5 text-xs lg:inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-hibiscus-200 animate-pulse" />
            AI Analyst
          </Link>

          {/* Mobile toggle */}
          <button
            onClick={() => setMobileOpen((p) => !p)}
            className="btn-ghost p-1.5 lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t border-bg-border bg-bg-secondary px-4 py-3 lg:hidden">
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-sm text-text-secondary hover:text-text-primary"
            >
              {l.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
