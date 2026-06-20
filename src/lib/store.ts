import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { WatchlistItem } from "@/types";

interface WatchlistStore {
  items: WatchlistItem[];
  addItem: (item: WatchlistItem) => void;
  removeItem: (ticker: string) => void;
  hasItem: (ticker: string) => boolean;
}

export const useWatchlist = create<WatchlistStore>()(
  persist(
    (set, get) => ({
      items: [
        { ticker: "AAPL", name: "Apple Inc.", addedAt: new Date().toISOString() },
        { ticker: "MSFT", name: "Microsoft Corp.", addedAt: new Date().toISOString() },
        { ticker: "NVDA", name: "NVIDIA Corp.", addedAt: new Date().toISOString() },
        { ticker: "GOOGL", name: "Alphabet Inc.", addedAt: new Date().toISOString() },
        { ticker: "TSLA", name: "Tesla Inc.", addedAt: new Date().toISOString() },
      ],
      addItem: (item) => {
        const exists = get().items.find((i) => i.ticker === item.ticker);
        if (!exists) set((state) => ({ items: [...state.items, item] }));
      },
      removeItem: (ticker) =>
        set((state) => ({ items: state.items.filter((i) => i.ticker !== ticker) })),
      hasItem: (ticker) => get().items.some((i) => i.ticker === ticker),
    }),
    { name: "equisense-watchlist" }
  )
);

interface UIStore {
  sidebarOpen: boolean;
  setSidebarOpen: (v: boolean) => void;
  theme: "dark";
}

export const useUI = create<UIStore>((set) => ({
  sidebarOpen: true,
  setSidebarOpen: (v) => set({ sidebarOpen: v }),
  theme: "dark",
}));
