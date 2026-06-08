import { createFileRoute } from "@tanstack/react-router";
import { Kpi, PortfolioGrowthCard, AllocationDonut, HoldingsTable, ReturnsByClass } from "@/components/DashboardWidgets";
import { Wallet, TrendingUp, Activity, Layers } from "lucide-react";

export const Route = createFileRoute("/_app/portfolio")({
  head: () => ({ meta: [{ title: "Portfolio Analytics · ICICI Direct" }] }),
  component: () => (
    <>
      <header>
        <h1 className="text-3xl font-display font-bold">Portfolio Analytics</h1>
        <p className="text-sm text-muted-foreground mt-1">All your holdings across stocks, MFs, ETFs, IPOs, bonds, NPS and commodities.</p>
      </header>
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Kpi label="Invested Value" value="₹19,40,000" icon={Wallet} sub="across 47 instruments" />
        <Kpi label="Current Value" value="₹24,86,750" delta="+28.2%" icon={TrendingUp} />
        <Kpi label="Total Gain" value="+₹5,46,750" delta="+28.2%" icon={Activity} />
        <Kpi label="Diversification" value="8.4 / 10" delta="Well diversified" icon={Layers} sub="6 asset classes" />
      </section>
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2"><PortfolioGrowthCard /></div>
        <AllocationDonut />
      </section>
      <ReturnsByClass />
      <HoldingsTable />
    </>
  ),
});
