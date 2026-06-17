import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Briefcase, Home, Car, GraduationCap, Plane, Target, Pencil, PlayCircle, Sparkles, Plus } from "lucide-react";
import { useWealth, formatINR, type Goal } from "@/lib/store";
import { GoalModal } from "@/components/GoalModal";
import { SimulateScenarioModal } from "@/components/SimulateScenarioModal";

export const Route = createFileRoute("/_app/goals")({
  head: () => ({ meta: [{ title: "Goals · ICICI Direct" }] }),
  component: Goals,
});

const ICONS: Record<Goal["template"], any> = {
  Retirement: Briefcase, House: Home, Car: Car, Education: GraduationCap, Vacation: Plane, Custom: Target,
};

const STRATEGY: Record<Goal["template"], { mix: string[]; why: string; risk: string; ret: string; products: string[] }> = {
  Retirement: {
    mix: ["60% Equity MFs", "25% NPS", "10% Debt", "5% Gold"],
    why: "Long horizon (15+ yrs) lets equity compound through cycles; NPS adds tax efficiency u/s 80CCD(1B); gold hedges inflation.",
    risk: "Moderate-High", ret: "11–13% / yr",
    products: ["ICICI Pru Bluechip", "Parag Parikh Flexi Cap", "NPS Tier 1 LC50", "SGB"],
  },
  House: {
    mix: ["40% Equity MFs", "40% Debt MFs", "15% Hybrid", "5% Liquid"],
    why: "5–10 yr horizon — balance growth with capital protection so corpus is liquid near purchase.",
    risk: "Moderate", ret: "9–10% / yr",
    products: ["ICICI Pru Equity & Debt", "HDFC Short Term Debt", "Liquid Fund"],
  },
  Car: {
    mix: ["20% Hybrid", "60% Short Debt", "20% Liquid"],
    why: "Short horizon (2–3 yrs) means capital protection beats returns — avoid equity drawdowns near purchase.",
    risk: "Low", ret: "6–7.5% / yr",
    products: ["Short Duration Fund", "Liquid Fund", "Arbitrage Fund"],
  },
  Education: {
    mix: ["55% Equity MFs", "30% Debt MFs", "15% Sukanya/PPF"],
    why: "10+ yr horizon with rising costs — equity for growth, debt for stability, government schemes for safety+tax breaks.",
    risk: "Moderate-High", ret: "10–12% / yr",
    products: ["ICICI Pru Bluechip", "Sukanya Samriddhi", "Children's Fund"],
  },
  Vacation: {
    mix: ["100% Liquid / Ultra-Short Debt"],
    why: "<1 yr horizon — preserve capital. Even a 5% equity drop ruins a holiday budget.",
    risk: "Very Low", ret: "5.5–6.5% / yr",
    products: ["Liquid Fund", "Overnight Fund"],
  },
  Custom: {
    mix: ["50% Equity MFs", "35% Debt", "15% Gold"],
    why: "Balanced default mix — refine in the AI Wealth Coach for your specific timeline.",
    risk: "Moderate", ret: "9–11% / yr",
    products: ["Flexi Cap Fund", "Short Duration Fund", "SGB"],
  },
};

function Goals() {
  const { goals, updateGoal } = useWealth();
  const [editing, setEditing] = useState<Goal | null>(null);
  const [adding, setAdding] = useState(false);
  const [simulate, setSimulate] = useState<Goal | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const visible = goals.filter((g) => !g.archived);

  return (
    <>
      <header className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold">Goals</h1>
          <p className="text-sm text-muted-foreground mt-1">Plan, track and simulate every financial milestone.</p>
        </div>
        <button onClick={() => setAdding(true)} className="px-4 py-2.5 rounded-lg text-sm font-semibold text-primary-foreground glow flex items-center gap-2" style={{ background: "var(--gradient-primary)" }}>
          <Plus className="size-4" /> New Goal
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {visible.map((g) => {
          const Icon = ICONS[g.template];
          const pct = Math.round((g.current / g.target) * 100);
          const monthsLeft = Math.max(1, (g.byYear - new Date().getFullYear()) * 12);
          const required = Math.max(0, (g.target - g.current) / monthsLeft);
          const s = STRATEGY[g.template];
          const isOpen = expanded === g.id;

          return (
            <div key={g.id} className="surface p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="size-10 rounded-xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center">
                  <Icon className="size-5" />
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => setEditing(g)} className="size-8 rounded-lg border border-border hover:bg-muted flex items-center justify-center"><Pencil className="size-3.5" /></button>
                  <button onClick={() => updateGoal(g.id, { archived: true })} className="text-[10px] uppercase tracking-wider px-2 py-1 rounded-md border border-border hover:bg-muted text-muted-foreground">Archive</button>
                </div>
              </div>

              <div>
                <h3 className="font-display font-bold text-lg">{g.name}</h3>
                <div className="text-xs text-muted-foreground">{g.template}</div>
              </div>

              <div>
                <div className="flex items-baseline justify-between">
                  <span className="text-2xl font-display font-bold gradient-text">{pct}%</span>
                  <span className="text-xs text-muted-foreground">by {g.byYear}</span>
                </div>
                <div className="mt-2 h-2 rounded-full bg-muted overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${Math.min(pct, 100)}%`, background: "var(--gradient-primary)" }} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div><div className="text-muted-foreground">Current</div><div className="font-semibold">{formatINR(g.current, { compact: true })}</div></div>
                <div><div className="text-muted-foreground">Target</div><div className="font-semibold">{formatINR(g.target, { compact: true })}</div></div>
                <div><div className="text-muted-foreground">Monthly SIP</div><div className="font-semibold">₹{g.monthlySip.toLocaleString("en-IN")}</div></div>
                <div><div className="text-muted-foreground">Required / mo</div><div className="font-semibold">₹{Math.round(required).toLocaleString("en-IN")}</div></div>
              </div>

              <button onClick={() => setExpanded(isOpen ? null : g.id)} className="w-full text-left p-3 rounded-xl border border-primary/30 bg-primary/5 hover:bg-primary/10 transition">
                <div className="flex items-center gap-2 text-primary text-xs font-semibold uppercase tracking-wider">
                  <Sparkles className="size-3.5" /> AI Strategy
                </div>
                <div className="text-xs text-muted-foreground mt-1">{isOpen ? "Hide details" : `${s.mix.join(" · ")}`}</div>
              </button>

              {isOpen && (
                <div className="space-y-2 text-xs">
                  <div className="font-semibold text-foreground">Recommended Allocation</div>
                  <ul className="list-disc list-inside text-muted-foreground space-y-0.5">
                    {s.mix.map((m) => <li key={m}>{m}</li>)}
                  </ul>
                  <div className="pt-2 border-t border-border">
                    <div><b>Why:</b> <span className="text-muted-foreground">{s.why}</span></div>
                    <div className="mt-1 flex gap-4"><span><b>Risk:</b> {s.risk}</span><span><b>Expected:</b> {s.ret}</span></div>
                    <div className="mt-1"><b>Products:</b> <span className="text-muted-foreground">{s.products.join(", ")}</span></div>
                  </div>
                </div>
              )}

              <button onClick={() => setSimulate(g)} className="w-full px-3 py-2 rounded-lg text-sm font-semibold border border-border hover:bg-muted flex items-center justify-center gap-2">
                <PlayCircle className="size-4" /> Simulate Scenario
              </button>
            </div>
          );
        })}
      </div>

      {visible.length === 0 && (
        <div className="surface p-10 text-center text-muted-foreground">No active goals — create your first goal to start planning.</div>
      )}

      {adding && <GoalModal onClose={() => setAdding(false)} />}
      {editing && <GoalModal initial={editing} onClose={() => setEditing(null)} />}
      {simulate && <SimulateScenarioModal goal={simulate} onClose={() => setSimulate(null)} />}
    </>
  );
}
