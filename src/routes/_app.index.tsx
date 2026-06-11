import { createFileRoute, Link } from "@tanstack/react-router";
import { Wallet, TrendingUp, Target, Activity, PiggyBank, Trophy, ShieldCheck } from "lucide-react";
import {
  Kpi, PortfolioGrowthCard, AllocationDonut, WealthRingsCard,
  HoldingsTable, ReturnsByClass, AICoachStrip,
} from "@/components/DashboardWidgets";

export const Route = createFileRoute("/_app/")({
  head: () => ({
    meta: [
      { title: "Wealth Fitness Dashboard · ICICI Direct" },
      { name: "description", content: "AI-powered portfolio, goals, peer benchmarking and wealth coaching across all your ICICI Direct investments." },
    ],
  }),
  component: Home,
});

function Home() {
  return (
    <>
      {/* Hero */}
      <section className="surface p-5 sm:p-6 lg:p-8 relative overflow-hidden">
        <div className="absolute inset-0 opacity-60" style={{ background: "var(--gradient-hero)" }} />
        <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="min-w-0">
            <div className="text-[11px] uppercase tracking-widest text-primary font-semibold">Good evening, Preksha</div>
            <h1 className="mt-1 text-2xl sm:text-3xl lg:text-4xl font-display font-bold">
              Your wealth is <span className="gradient-text">fit & growing</span>
            </h1>
            <p className="mt-2 text-sm text-muted-foreground max-w-xl">
              Net worth up 14.2% YTD across stocks, mutual funds, ETFs, NPS and gold. Three new coach insights waiting for you.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button className="flex-1 sm:flex-none px-4 py-2.5 rounded-lg text-sm font-semibold text-primary-foreground glow"
                    style={{ background: "var(--gradient-primary)" }}>
              Run Wealth Checkup
            </button>
            <Link to="/invest" className="flex-1 sm:flex-none text-center px-4 py-2.5 rounded-lg text-sm font-semibold border border-border hover:bg-muted">
              Add Investment
            </Link>
          </div>
        </div>
      </section>


      {/* KPIs */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Kpi label="Net Worth" value="₹24,86,750" delta="+14.2% YTD" icon={Wallet} sub="vs ₹21,77,300" />
        <Kpi label="Today's Gain" value="+₹8,420" delta="+0.34%" icon={TrendingUp} sub="market open" />
        <Kpi label="Portfolio Return" value="16.8%" delta="+2.1% vs peers" icon={Activity} sub="XIRR · 1Y" />
        <Kpi label="Monthly SIP" value="₹35,000" delta="18 mo streak" icon={PiggyBank} sub="auto-debit on 5th" />
        <Kpi label="Goal Completion" value="64%" delta="ahead of plan" icon={Target} sub="across 3 goals" />
        <Kpi label="Active Investments" value="47" sub="14 stocks · 12 MFs · 8 ETFs" icon={Trophy} />
        <Kpi label="Wealth Health Score" value="82 / 100" delta="Top 18%" icon={ShieldCheck} sub="Excellent" />
        <Kpi label="Risk Alignment" value="Moderate" sub="matches your profile" icon={ShieldCheck} delta="On target" />
      </section>

      {/* Coach */}
      <AICoachStrip />

      {/* Main grid */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2"><PortfolioGrowthCard /></div>
        <WealthRingsCard />
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <AllocationDonut />
        <div className="lg:col-span-2"><ReturnsByClass /></div>
      </section>

      <HoldingsTable />
    </>
  );
}
