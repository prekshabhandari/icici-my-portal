import { createFileRoute } from "@tanstack/react-router";
import { Target, Home, Briefcase, Sparkles } from "lucide-react";

export const Route = createFileRoute("/_app/goals")({
  head: () => ({ meta: [{ title: "Goal Tracker · ICICI Direct" }] }),
  component: Goals,
});

const goals = [
  { name: "Retirement Corpus", icon: Briefcase, target: 25000000, current: 4860000, by: 2048, monthly: 22000, areas: "MF · NPS · Stocks" },
  { name: "Buy Dream Home", icon: Home, target: 12000000, current: 4200000, by: 2032, monthly: 18000, areas: "Stocks · MF · Bonds" },
  { name: "Children's Education", icon: Target, target: 6000000, current: 1450000, by: 2034, monthly: 8000, areas: "MF · ETF" },
];

const fmt = (n: number) => "₹" + (n / 100000).toFixed(1) + "L";

function Goals() {
  return (
    <>
      <header className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold">Goal Tracker</h1>
          <p className="text-sm text-muted-foreground mt-1">Long-term wealth creation, retirement, and regular income planning.</p>
        </div>
        <button className="px-4 py-2.5 rounded-lg text-sm font-semibold text-primary-foreground glow"
                style={{ background: "var(--gradient-primary)" }}>
          + New Goal
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {goals.map((g) => {
          const pct = Math.round((g.current / g.target) * 100);
          const Icon = g.icon;
          return (
            <div key={g.name} className="surface p-6">
              <div className="flex items-center justify-between">
                <div className="size-10 rounded-xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center">
                  <Icon className="size-5" />
                </div>
                <div className="text-[11px] uppercase tracking-widest text-success font-semibold">On Track</div>
              </div>
              <h3 className="mt-4 font-display font-bold text-lg">{g.name}</h3>
              <div className="text-xs text-muted-foreground">{g.areas}</div>

              <div className="mt-5">
                <div className="flex items-baseline justify-between">
                  <span className="text-2xl font-display font-bold gradient-text">{pct}%</span>
                  <span className="text-xs text-muted-foreground">by {g.by}</span>
                </div>
                <div className="mt-2 h-2 rounded-full bg-muted overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${pct}%`, background: "var(--gradient-primary)" }} />
                </div>
                <div className="mt-3 flex justify-between text-xs">
                  <span><span className="text-muted-foreground">Current</span><br/><b>{fmt(g.current)}</b></span>
                  <span className="text-right"><span className="text-muted-foreground">Target</span><br/><b>{fmt(g.target)}</b></span>
                </div>
                <div className="mt-4 pt-4 border-t border-border text-xs flex justify-between items-center">
                  <span className="text-muted-foreground">Monthly SIP</span>
                  <span className="font-semibold">₹{g.monthly.toLocaleString("en-IN")}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="surface p-6 relative overflow-hidden">
        <div className="absolute inset-0 opacity-50" style={{ background: "var(--gradient-hero)" }} />
        <div className="relative">
          <div className="flex items-center gap-2">
            <Sparkles className="size-5 text-primary" />
            <h3 className="text-xl font-display font-bold">AI Goal Predictor</h3>
          </div>
          <p className="text-sm text-muted-foreground mt-1 max-w-2xl">
            At your current investment pace, you'll reach your retirement corpus of ₹2.5 Cr by <b className="text-foreground">2048</b>.
            Increasing your SIP by <b className="text-primary">₹3,000/month</b> can bring this forward to <b className="text-foreground">2044</b>.
          </p>
          <div className="mt-4 flex gap-3">
            <button className="px-4 py-2 rounded-lg text-sm font-semibold text-primary-foreground" style={{ background: "var(--gradient-primary)" }}>Apply suggestion</button>
            <button className="px-4 py-2 rounded-lg text-sm font-semibold border border-border hover:bg-muted">Simulate scenarios</button>
          </div>
        </div>
      </div>
    </>
  );
}
