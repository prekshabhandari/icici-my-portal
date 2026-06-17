import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Heart, ShieldAlert, Activity, Layers, AlertTriangle, TrendingUp, ArrowRight, Sparkles, ChevronRight } from "lucide-react";
import { RadialBarChart, RadialBar, ResponsiveContainer, PolarAngleAxis } from "recharts";
import { useWealth, selectPortfolioStats } from "@/lib/store";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/risk")({
  head: () => ({ meta: [{ title: "AI Wealth Checkup · ICICI Direct" }] }),
  component: Checkup,
});

type Check = {
  id: string;
  label: string;
  score: number;
  status: "strength" | "warn" | "fail";
  note: string;
};

type Recommendation = {
  id: string;
  title: string;
  impact: string;
  action: string;
  body: string;
  href?: string;
  cta: string;
};

function Checkup() {
  const navigate = useNavigate();
  const state = useWealth();
  const stats = useMemo(() => selectPortfolioStats(state), [state]);
  const [picked, setPicked] = useState<Recommendation | null>(null);

  const checks = useMemo<Check[]>(() => {
    const equityValue = (stats.byType.Stock ?? 0) + (stats.byType.ETF ?? 0);
    const equityPct = stats.current ? (equityValue / stats.current) * 100 : 0;
    const debtPct = stats.current ? ((stats.byType.Bond ?? 0) + (stats.byType.NPS ?? 0)) / stats.current * 100 : 0;
    const top = [...state.holdings].sort((a, b) => b.qty * b.ltp - a.qty * a.ltp)[0];
    const concPct = top && stats.current ? (top.qty * top.ltp) / stats.current * 100 : 0;
    const emergency = stats.cash >= 300000;
    const goalAvg = state.goals.length ? state.goals.reduce((a, g) => a + g.current / g.target, 0) / state.goals.length * 100 : 0;

    return [
      { id: "div", label: "Diversification", score: Math.min(100, Object.keys(stats.byType).length * 15), status: Object.keys(stats.byType).length >= 5 ? "strength" : "warn", note: `${Object.keys(stats.byType).length} asset classes held` },
      { id: "risk", label: "Risk Alignment", score: state.profile.risk === "Moderate" && equityPct >= 40 && equityPct <= 65 ? 92 : 70, status: state.profile.risk === "Moderate" && equityPct >= 40 && equityPct <= 65 ? "strength" : "warn", note: `Equity ${equityPct.toFixed(0)}% vs target 50–60%` },
      { id: "goal", label: "Goal Progress", score: Math.round(goalAvg), status: goalAvg > 60 ? "strength" : goalAvg > 40 ? "warn" : "fail", note: `${state.goals.length} goals · avg ${goalAvg.toFixed(0)}% funded` },
      { id: "alloc", label: "Asset Allocation", score: debtPct > 15 ? 80 : 55, status: debtPct > 15 ? "strength" : "warn", note: `Debt ${debtPct.toFixed(0)}% — target 20–30%` },
      { id: "em", label: "Emergency Fund", score: emergency ? 95 : 40, status: emergency ? "strength" : "fail", note: `Cash ${(stats.cash / 100000).toFixed(1)} L — target 6 months expenses` },
      { id: "conc", label: "Concentration Risk", score: 100 - concPct, status: concPct < 18 ? "strength" : concPct < 25 ? "warn" : "fail", note: `Top holding ${concPct.toFixed(0)}% of portfolio` },
    ];
  }, [state, stats]);

  const overall = Math.round(checks.reduce((a, c) => a + c.score, 0) / checks.length);

  const recs: Recommendation[] = useMemo(() => {
    const out: Recommendation[] = [];
    const debtPct = stats.current ? ((stats.byType.Bond ?? 0) + (stats.byType.NPS ?? 0)) / stats.current * 100 : 0;
    const top = [...state.holdings].sort((a, b) => b.qty * b.ltp - a.qty * a.ltp)[0];
    const concPct = top && stats.current ? (top.qty * top.ltp) / stats.current * 100 : 0;

    if (debtPct < 20) out.push({ id: "debt", title: "Increase debt exposure to 25%", impact: "Reduces 1Y volatility by ~1.8%", action: "Add ₹85,000 to short-duration debt", body: "Your debt allocation is below target. Adding short-duration debt funds reduces drawdowns during equity corrections while still beating FDs by 1–1.5%.", cta: "Invest in Debt Fund", href: "/invest" });
    if (concPct > 18) out.push({ id: "conc", title: `Trim ${top.name} below 18%`, impact: "Lowers concentration risk score by 14pts", action: `Sell ~${Math.round((concPct - 18) * stats.current / 100 / top.ltp)} units`, body: `${top.name} is ${concPct.toFixed(0)}% of your portfolio. Concentrated positions amplify both gains and losses. Reallocating across 3–5 alternatives smooths returns.`, cta: "Open Holdings", href: "/portfolio" });
    if (stats.cash < 300000) out.push({ id: "em", title: "Build 6-month emergency fund", impact: "Removes the biggest financial risk", action: "Park ₹3 L in a liquid fund", body: "An emergency fund prevents you from selling equity at a loss during a life event. Liquid funds offer 6–7% returns with instant redemption.", cta: "Invest in Liquid Fund", href: "/invest" });
    out.push({ id: "intl", title: "Add international diversification", impact: "Cuts home-country risk; +USD hedge", action: "10% in S&P 500 Index Fund", body: "Indian markets are 3% of global market cap. International funds (e.g. ICICI Pru S&P 500) give USD exposure and reduce correlation with NSE.", cta: "Invest Internationally", href: "/invest" });
    out.push({ id: "sip", title: "Step up monthly SIP by ₹3,000", impact: "Retirement goal 4 years earlier", action: "₹35K → ₹38K from next month", body: "A 9% SIP step-up compounded for 20 years adds ~₹42 L to your retirement corpus without lifestyle impact.", cta: "Update SIP", href: "/goals" });
    return out;
  }, [state, stats]);

  const tone = (s: Check["status"]) =>
    s === "strength" ? "border-success/40 bg-success/5 text-success"
    : s === "warn" ? "border-amber-500/40 bg-amber-500/5 text-amber-400"
    : "border-destructive/40 bg-destructive/5 text-destructive";

  return (
    <>
      <header className="flex items-center gap-3">
        <div className="size-12 rounded-2xl flex items-center justify-center text-primary-foreground glow" style={{ background: "var(--gradient-primary)" }}>
          <Heart className="size-6" />
        </div>
        <div>
          <h1 className="text-3xl font-display font-bold">AI Wealth Checkup</h1>
          <p className="text-sm text-muted-foreground">Six-point fitness scan across your entire portfolio.</p>
        </div>
      </header>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="surface p-6">
          <div className="flex items-center gap-2 text-muted-foreground text-xs uppercase tracking-widest font-semibold">
            <ShieldAlert className="size-4" /> Overall Wealth Score
          </div>
          <div className="relative">
            <ResponsiveContainer width="100%" height={220}>
              <RadialBarChart innerRadius="70%" outerRadius="100%" data={[{ name: "s", value: overall, fill: "var(--color-primary)" }]} startAngle={220} endAngle={-40}>
                <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
                <RadialBar background={{ fill: "var(--color-muted)" }} dataKey="value" cornerRadius={20} />
              </RadialBarChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-4xl font-display font-bold gradient-text">{overall}</div>
              <div className="text-xs text-muted-foreground">{overall >= 80 ? "Excellent" : overall >= 60 ? "Healthy" : "Needs Attention"}</div>
            </div>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
            <div className="p-2 rounded-lg border border-success/30 bg-success/5">
              <div className="text-success font-semibold">Strengths</div>
              <div className="text-foreground">{checks.filter((c) => c.status === "strength").length}</div>
            </div>
            <div className="p-2 rounded-lg border border-amber-500/30 bg-amber-500/5">
              <div className="text-amber-400 font-semibold">Watch</div>
              <div className="text-foreground">{checks.filter((c) => c.status !== "strength").length}</div>
            </div>
          </div>
        </div>

        <div className="surface p-6 lg:col-span-2 space-y-3">
          {checks.map((c) => {
            const Icon = c.id === "div" ? Layers : c.id === "risk" ? ShieldAlert : c.id === "goal" ? TrendingUp : c.id === "alloc" ? Activity : c.id === "em" ? AlertTriangle : Layers;
            return (
              <div key={c.id} className="flex items-center gap-4">
                <div className={`size-10 rounded-xl flex items-center justify-center shrink-0 border ${tone(c.status)}`}>
                  <Icon className="size-5" />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-baseline">
                    <span className="text-sm font-semibold">{c.label}</span>
                    <span className="text-sm font-display font-bold">{c.score} / 100</span>
                  </div>
                  <div className="text-xs text-muted-foreground">{c.note}</div>
                  <div className="mt-2 h-1.5 rounded-full bg-muted overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${c.score}%`, background: "var(--gradient-primary)" }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 surface p-5">
          <div className="flex items-center gap-2 text-primary text-xs font-semibold uppercase tracking-widest">
            <Sparkles className="size-3.5" /> AI Summary
          </div>
          <p className="text-sm mt-2 text-muted-foreground">
            Your portfolio is <b className="text-foreground">{overall >= 80 ? "excellent" : "healthy"}</b>. The top-3 actions on the right can push your score to <b className="text-success">~91</b> and reduce drawdown by <b className="text-foreground">~2.3%</b>. Click any recommendation for impact details and a one-tap action.
          </p>
        </div>

        <div className="lg:col-span-2 space-y-2">
          <div className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">Recommendations · click to explore</div>
          {recs.map((r) => (
            <button key={r.id} onClick={() => setPicked(r)}
                    className="w-full text-left p-4 rounded-xl border border-border bg-card/60 hover:border-primary/40 hover:bg-card transition flex items-center gap-3">
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm">{r.title}</div>
                <div className="text-xs text-muted-foreground">{r.impact} · {r.action}</div>
              </div>
              <ChevronRight className="size-4 text-primary shrink-0" />
            </button>
          ))}
        </div>
      </section>

      {picked && (
        <div className="fixed inset-0 z-50 bg-background/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-4" onClick={() => setPicked(null)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-lg surface p-6 space-y-4">
            <div className="flex items-center gap-2 text-primary text-xs font-semibold uppercase tracking-widest">
              <Sparkles className="size-3.5" /> Recommendation
            </div>
            <h3 className="font-display font-bold text-xl">{picked.title}</h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg border border-primary/30 bg-primary/5">
                <div className="text-muted-foreground">Impact</div>
                <div className="font-semibold mt-1 text-foreground">{picked.impact}</div>
              </div>
              <div className="p-3 rounded-lg border border-border bg-card">
                <div className="text-muted-foreground">Action</div>
                <div className="font-semibold mt-1 text-foreground">{picked.action}</div>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">{picked.body}</p>
            <div className="flex gap-2 pt-2">
              <button onClick={() => setPicked(null)} className="flex-1 px-4 py-2.5 rounded-lg text-sm font-semibold border border-border hover:bg-muted">Dismiss</button>
              <button onClick={() => { if (picked.href) navigate({ to: picked.href as any }); else toast.success("Action applied"); setPicked(null); }}
                      className="flex-1 px-4 py-2.5 rounded-lg text-sm font-semibold text-primary-foreground glow flex items-center justify-center gap-2" style={{ background: "var(--gradient-primary)" }}>
                {picked.cta} <ArrowRight className="size-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
