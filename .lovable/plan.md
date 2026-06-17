# ICICI Direct Wealth Portal — Production Upgrade Plan

This is a large upgrade. I'll do it in **4 shippable phases** so you can review progress after each. All work modifies the existing project — no duplicate pages.

---

## Phase 1 — Foundation (Global state, profile, live clock, market data layer)

**New infrastructure**
- `src/lib/store.ts` — Zustand store with localStorage persistence for: user profile, holdings, goals, watchlists, alerts, chat history, settings.
- `src/lib/market.ts` — Market data service. Uses **Yahoo Finance public endpoints** (no key needed) for Nifty 50, Sensex, Bank Nifty, Gold, Silver, USD/INR, and individual stock quotes. Falls back to realistic simulated ticks if blocked. Architected so NSE/BSE APIs can be swapped in later.
- `src/hooks/useMarketData.ts` — React Query hooks (`useIndex`, `useQuote`, `useMovers`) with auto-refresh every 30s.
- `src/lib/ai.ts` — Lovable AI Gateway client (server function) powering Wealth Coach, Forecast reasoning, Checkup, Goal Strategy, Peer recommendations. Uses `google/gemini-2.5-flash`.

**Topbar upgrade (`DashboardShell.tsx`)**
- Live ticking date/time (IST).
- Dynamic greeting: Good Morning / Afternoon / Evening based on local hour.
- Profile dropdown → opens **Profile Settings** modal (First/Last name, Email, Phone, masked PAN, Risk Profile, Investment Experience, Photo upload). Persisted.
- Live Nifty/Sensex mini-ticker.

---

## Phase 2 — Core wealth modules (Home, Holdings, Search, Watchlist)

**Home dashboard (`_app.index.tsx`)**
- KPIs computed from actual holdings store: Portfolio Value, Today's P/L, Overall Return, **XIRR**, Net Worth, Cash, Asset Allocation.
- **Active Alerts widget** — engine generates alerts from real conditions (target hit, SIP due, goal lag, concentration >25%, market dip opportunity). Clickable → deep-link to the relevant page.
- Live market snapshot strip.

**Holdings (`_app.portfolio.tsx`)**
- Full CRUD: add / edit / delete holdings via modal.
- Auto-complete stock/MF search backed by market service.
- Live LTP, current value, gain/loss per row.
- Tabs: Equity, MF, ETF, Bonds, Gold, Cash. Allocation donut + treemap.

**Smart Search (global, in topbar)**
- Command palette (⌘K) returning Stocks/MF/ETF/Bonds with price, return, risk score, AI recommendation.
- Row actions: Watchlist · Portfolio · Invest (opens One-Touch swipe modal — reuses existing `SwipeToPay`).

**Watchlist (new `_app.watchlist.tsx`)**
- Multiple named watchlists, add/remove, live price/Δ/volume/52w H-L.

---

## Phase 3 — AI modules (Coach, Checkup, Forecast, Goals, Simulate, Peers, Insights)

**AI Wealth Coach (`ChatBot.tsx` + `_app.coach.tsx`)**
- Replaces static replies. Streaming responses from Lovable AI with context: portfolio, goals, risk profile, latest market snapshot.
- Persistent chat history, suggested prompts, follow-ups, typing indicator, source citations.

**AI Wealth Checkup (new `_app.checkup.tsx` — links from Home & Risk)**
- Scores Diversification, Risk Alignment, Goal Progress, Allocation, Emergency Fund, Concentration.
- Overall 0–100 score + strengths/weaknesses.
- Every recommendation card on the right is **clickable** → details drawer with impact projection + action button (Increase SIP / Reduce concentration / Add debt / Add intl).

**Market Forecast (`_app.simulator.tsx` upgrade)**
- Pulls live Nifty data, computes volatility-based bullish/bearish/neutral outlooks.
- Shows confidence %, risk level, **AI-generated "why"** explanation.

**Goals (`_app.goals.tsx`)**
- Full CRUD (create/edit/delete/archive). Templates: Retirement, House, Car, Education, Vacation.
- Per goal: Target, Progress, Monthly Required, Expected Completion.
- **AI Strategy Engine** → recommended allocation + why + expected return + product suggestions.
- **Simulate Scenario** button → 6 scenarios (Up 10%, Down 15%, Inflation, Extra SIP, Early Retire, Custom). Charts showing portfolio + goal impact and new completion date.

**Peer Benchmark (`_app.peers.tsx`)**
- Compare vs Conservative / Balanced / Aggressive cohorts.
- AI gap analysis with clickable recommendations (View Details / Watchlist / **Invest** → swipe modal).

**Market Insights (new section on Home or `_app.insights.tsx`)**
- Daily AI-generated summary, trending sectors, opportunities, risks, confidence bars.

---

## Phase 4 — Polish

- Mobile-responsive sweep of all new modals/tables.
- Loading skeletons, error boundaries, empty states.
- Toast feedback for every mutation.
- Glassmorphism pass, ICICI orange consistency, chart styling.

---

## Technical details

- **Stack** — keep TanStack Start + React 19 + Tailwind v4 + shadcn + Recharts. Add: `zustand` (state), `cmdk` (already shadcn-installed).
- **AI** — Lovable AI Gateway via a single `createServerFn` (`src/lib/ai.functions.ts`) calling `google/gemini-2.5-flash`. No client-side keys.
- **Market data** — Yahoo Finance v8 quote endpoint through a server function (avoids CORS). 30s refetch. Graceful fallback to seeded simulation if endpoint fails.
- **Persistence** — Zustand `persist` middleware → `localStorage`. No backend DB required.
- **Routing** — no new top-level sections beyond `/watchlist` and `/checkup`; existing nav preserved.

---

## Clarifications before I start

1. **AI provider** — OK to use **Lovable AI Gateway** (Gemini, billed via your Lovable workspace credits)? It's the fastest path; no setup needed.
2. **Live market data** — OK to use **Yahoo Finance** public endpoints for now (free, no key, works for Indian indices/stocks via `.NS` / `.BO` suffixes)? Real NSE/BSE feeds need paid licensing.
3. **Persistence** — **localStorage** is sufficient (per spec "Store user settings locally"), or do you want me to enable **Lovable Cloud** so data syncs across devices/logins?

Reply with answers (or just say "go with defaults: Lovable AI + Yahoo + localStorage") and I'll start Phase 1.
