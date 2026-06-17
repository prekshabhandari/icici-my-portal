import { create } from "zustand";
import { persist } from "zustand/middleware";

export type AssetType = "Stock" | "MF" | "ETF" | "Bond" | "Gold" | "NPS" | "Cash";

export type Holding = {
  id: string;
  symbol: string;
  name: string;
  type: AssetType;
  qty: number;
  avgPrice: number;
  ltp: number; // last traded price (updated by live ticker if available)
};

export type Goal = {
  id: string;
  name: string;
  template: "Retirement" | "House" | "Car" | "Education" | "Vacation" | "Custom";
  target: number;
  current: number;
  monthlySip: number;
  byYear: number;
  archived?: boolean;
};

export type WatchItem = { symbol: string; name: string };

export type ChatMsg = { role: "user" | "assistant"; text: string; ts: number };

export type Profile = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  pan: string; // stored masked-style (e.g. ABCDE1234F)
  risk: "Conservative" | "Moderate" | "Aggressive";
  experience: "Beginner" | "Intermediate" | "Expert";
  avatarDataUrl?: string;
};

export type Alert = {
  id: string;
  kind: "target" | "sip" | "goal" | "concentration" | "opportunity";
  severity: "info" | "warn" | "ok";
  title: string;
  body: string;
  href?: string;
};

type State = {
  profile: Profile;
  holdings: Holding[];
  goals: Goal[];
  watchlists: { name: string; items: WatchItem[] }[];
  activeWatchlist: number;
  chat: ChatMsg[];

  updateProfile: (p: Partial<Profile>) => void;

  addHolding: (h: Omit<Holding, "id">) => void;
  updateHolding: (id: string, p: Partial<Holding>) => void;
  removeHolding: (id: string) => void;
  setLtp: (symbol: string, ltp: number) => void;

  addGoal: (g: Omit<Goal, "id">) => void;
  updateGoal: (id: string, p: Partial<Goal>) => void;
  removeGoal: (id: string) => void;

  addToWatchlist: (item: WatchItem) => void;
  removeFromWatchlist: (symbol: string) => void;
  createWatchlist: (name: string) => void;
  setActiveWatchlist: (i: number) => void;

  pushChat: (m: ChatMsg) => void;
  clearChat: () => void;
};

const seedHoldings: Holding[] = [
  { id: "h1", symbol: "HDFCBANK.NS", name: "HDFC Bank", type: "Stock", qty: 120, avgPrice: 1485, ltp: 1672.3 },
  { id: "h2", symbol: "RELIANCE.NS", name: "Reliance Industries", type: "Stock", qty: 60, avgPrice: 2615, ltp: 2945.5 },
  { id: "h3", symbol: "ICICIBANK.NS", name: "ICICI Bank", type: "Stock", qty: 150, avgPrice: 1010, ltp: 1278.4 },
  { id: "h4", symbol: "ICICIPRUBLUE", name: "ICICI Pru Bluechip · Direct", type: "MF", qty: 1850, avgPrice: 78, ltp: 92.4 },
  { id: "h5", symbol: "NIFTYBEES.NS", name: "Nippon India Nifty BeES", type: "ETF", qty: 420, avgPrice: 215, ltp: 268.4 },
  { id: "h6", symbol: "SGB2024", name: "SGB 2024-IX (Gold)", type: "Gold", qty: 25, avgPrice: 5840, ltp: 7820 },
  { id: "h7", symbol: "NPSLC50", name: "NPS Tier 1 — LC50", type: "NPS", qty: 1, avgPrice: 195000, ltp: 215300 },
  { id: "h8", symbol: "CASH", name: "Cash · ICICI Bank ••5421", type: "Cash", qty: 1, avgPrice: 92500, ltp: 92500 },
];

const seedGoals: Goal[] = [
  { id: "g1", name: "Retirement Corpus", template: "Retirement", target: 25000000, current: 4860000, monthlySip: 22000, byYear: 2048 },
  { id: "g2", name: "Dream Home", template: "House", target: 12000000, current: 4200000, monthlySip: 18000, byYear: 2032 },
  { id: "g3", name: "Child's Education", template: "Education", target: 6000000, current: 1450000, monthlySip: 8000, byYear: 2034 },
];

export const useWealth = create<State>()(
  persist(
    (set) => ({
      profile: {
        firstName: "Preksha",
        lastName: "Bhandari",
        email: "preksha.bhandari@icicidirect.com",
        phone: "+91 98••• ••421",
        pan: "ABCDE1234F",
        risk: "Moderate",
        experience: "Intermediate",
      },
      holdings: seedHoldings,
      goals: seedGoals,
      watchlists: [
        {
          name: "My Watchlist",
          items: [
            { symbol: "TCS.NS", name: "Tata Consultancy" },
            { symbol: "INFY.NS", name: "Infosys" },
            { symbol: "MARUTI.NS", name: "Maruti Suzuki" },
            { symbol: "BHARTIARTL.NS", name: "Bharti Airtel" },
          ],
        },
        { name: "Long-term Bets", items: [] },
      ],
      activeWatchlist: 0,
      chat: [],

      updateProfile: (p) => set((s) => ({ profile: { ...s.profile, ...p } })),

      addHolding: (h) =>
        set((s) => ({ holdings: [...s.holdings, { ...h, id: crypto.randomUUID() }] })),
      updateHolding: (id, p) =>
        set((s) => ({ holdings: s.holdings.map((h) => (h.id === id ? { ...h, ...p } : h)) })),
      removeHolding: (id) => set((s) => ({ holdings: s.holdings.filter((h) => h.id !== id) })),
      setLtp: (symbol, ltp) =>
        set((s) => ({ holdings: s.holdings.map((h) => (h.symbol === symbol ? { ...h, ltp } : h)) })),

      addGoal: (g) => set((s) => ({ goals: [...s.goals, { ...g, id: crypto.randomUUID() }] })),
      updateGoal: (id, p) =>
        set((s) => ({ goals: s.goals.map((g) => (g.id === id ? { ...g, ...p } : g)) })),
      removeGoal: (id) => set((s) => ({ goals: s.goals.filter((g) => g.id !== id) })),

      addToWatchlist: (item) =>
        set((s) => {
          const wl = [...s.watchlists];
          const cur = wl[s.activeWatchlist];
          if (cur.items.some((i) => i.symbol === item.symbol)) return {};
          wl[s.activeWatchlist] = { ...cur, items: [...cur.items, item] };
          return { watchlists: wl };
        }),
      removeFromWatchlist: (symbol) =>
        set((s) => {
          const wl = [...s.watchlists];
          wl[s.activeWatchlist] = {
            ...wl[s.activeWatchlist],
            items: wl[s.activeWatchlist].items.filter((i) => i.symbol !== symbol),
          };
          return { watchlists: wl };
        }),
      createWatchlist: (name) =>
        set((s) => ({ watchlists: [...s.watchlists, { name, items: [] }] })),
      setActiveWatchlist: (i) => set({ activeWatchlist: i }),

      pushChat: (m) => set((s) => ({ chat: [...s.chat, m].slice(-100) })),
      clearChat: () => set({ chat: [] }),
    }),
    {
      name: "icici-wealth-v1",
      version: 1,
    },
  ),
);

// Derived helpers
export function selectPortfolioStats(s: State) {
  const holdings = s.holdings;
  const invested = holdings.reduce((a, h) => a + h.qty * h.avgPrice, 0);
  const current = holdings.reduce((a, h) => a + h.qty * h.ltp, 0);
  const gain = current - invested;
  const gainPct = invested ? (gain / invested) * 100 : 0;
  const byType = holdings.reduce<Record<string, number>>((acc, h) => {
    acc[h.type] = (acc[h.type] ?? 0) + h.qty * h.ltp;
    return acc;
  }, {});
  const cash = byType["Cash"] ?? 0;
  return { invested, current, gain, gainPct, byType, cash, netWorth: current };
}

export function formatINR(n: number, opts: { compact?: boolean } = {}) {
  const abs = Math.abs(n);
  const sign = n < 0 ? "-" : "";
  if (opts.compact) {
    if (abs >= 1e7) return `${sign}₹${(abs / 1e7).toFixed(2)} Cr`;
    if (abs >= 1e5) return `${sign}₹${(abs / 1e5).toFixed(2)} L`;
  }
  return `${sign}₹${abs.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
}
