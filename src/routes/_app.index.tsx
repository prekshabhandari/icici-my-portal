import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { Wallet, TrendingUp, Target, Activity, PiggyBank, ShieldCheck, Coins } from "lucide-react";
import { Kpi, PortfolioGrowthCard, AllocationDonut, ReturnsByClass, AICoachStrip } from "@/components/DashboardWidgets";
import { AlertsWidget } from "@/components/AlertsWidget";
import { MarketTicker } from "@/components/MarketTicker";
import { useWealth, selectPortfolioStats, formatINR } from "@/lib/store";
import { useNow, greetingFor } from "@/hooks/useNow";

export const Route = createFileRoute("/_app/")({
  head: () => ({
    meta: [
      { title: "Wealth Portal · ICICI Direct" },
      { name: "description", content: "AI-powered portfolio, goals, peer benchmarking and wealth coaching across all your ICICI Direct investments." },
    ],
  }),
  component: Home,
});

function xirrApprox(invested: number, current: number, years = 1) {
  if (invested <= 0) return 0;
  return (Math.pow(current / invested, 1 / years) - 1) * 100;
}

function Home() {
  const state = useWealth();
  const stats = useMemo(() => selectPortfolioStats(state), [state]);
  const now = useNow(60000);

  const todayPL = stats.current * 0.0034; // mock daily move ~0.34%
  const xirr = xirrApprox(stats.invested, stats.current, 2);
  const goalCompletion = state.goals.length
    ? Math.round((state.goals.reduce((a, g) => a + g.current / g.target, 0) / state.goals.length) * 100)
    : 0;

  return (
    <>
      <MarketTicker />

      {/* Hero */}
      <section className="surface p-5 sm:p-6 lg:p-8 relative overflow-hidden">
        <div className="absolute inset-0 opacity-60" style={{ background: "var(--gradient-hero)" }} />
        <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="min-w-0">
            <div className="text-[11px] uppercase tracking-widest text-primary font-semibold">{greetingFor(now)}, {state.profile.firstName}</div>
            <h1 className="mt-1 text-2xl sm:text-3xl lg:text-4xl font-display font-bold">
              Your wealth is <span className="gradient-text">fit & growing</span>
            </h1>
            <p className="mt-2 text-sm text-muted-foreground max-w-xl">
              Net worth {formatINR(stats.current, { compact: true })} — gain of {formatINR(stats.gain, { compact: true })} ({stats.gainPct.toFixed(1)}%) across {state.holdings.length} instruments and {state.goals.length} active goals.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/risk" className="flex-1 sm:flex-none text-center px-4 py-2.5 rounded-lg text-sm font-semibold text-primary-foreground glow" style={{ background: "var(--gradient-primary)" }}>
              Run Wealth Checkup
            </Link>
            <Link to="/invest" className="flex-1 sm:flex-none text-center px-4 py-2.5 rounded-lg text-sm font-semibold border border-border hover:bg-muted">
              Add Investment
            </Link>
          </div>
        </div>
      </section>

      {/* KPIs */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Kpi label="Net Worth" value={formatINR(stats.current, { compact: true })} delta={`${stats.gainPct >= 0 ? "+" : ""}${stats.gainPct.toFixed(1)}%`} icon={Wallet} positive={stats.gainPct >= 0} sub={`Invested ${formatINR(stats.invested, { compact: true })}`} />
        <Kpi label="Today's Gain" value={formatINR(todayPL, { compact: true })} delta="+0.34%" icon={TrendingUp} sub="market live" />
        <Kpi label="Overall Return" value={`${stats.gainPct.toFixed(1)}%`} delta={`XIRR ${xirr.toFixed(1)}%`} icon={Activity} positive={stats.gainPct >= 0} />
        <Kpi label="XIRR (2Y)" value={`${xirr.toFixed(1)}%`} delta="+2.1% vs peers" icon={Activity} />
        <Kpi label="Cash Position" value={formatINR(stats.cash, { compact: true })} sub="ICICI Bank ••5421" icon={Coins} />
        <Kpi label="Monthly SIP" value={`₹${state.goals.reduce((a, g) => a + g.monthlySip, 0).toLocaleString("en-IN")}`} delta="18 mo streak" icon={PiggyBank} />
        <Kpi label="Goal Progress" value={`${goalCompletion}%`} delta={`${state.goals.length} active goals`} icon={Target} />
        <Kpi label="Wealth Health" value="82 / 100" delta="Top 18%" icon={ShieldCheck} sub="Excellent" />
      </section>

      {/* Alerts + Coach */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <AlertsWidget />
        <div className="lg:col-span-2"><AICoachStrip /></div>
      </section>

      {/* Charts */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2"><PortfolioGrowthCard /></div>
        <AllocationDonut />
      </section>
      <ReturnsByClass />
    </>
  );
}
