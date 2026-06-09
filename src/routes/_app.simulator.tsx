import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip, ReferenceLine,
} from "recharts";
import {
  CloudLightning, CloudRain, Cloud, CloudSun, Sun, Sunrise,
  TrendingUp, TrendingDown, AlertTriangle, Sparkles,
} from "lucide-react";

export const Route = createFileRoute("/_app/simulator")({
  head: () => ({ meta: [{ title: "Market Forecast · ICICI Direct" }] }),
  component: Forecast,
});

type Scenario = {
  id: string;
  label: string;
  tagline: string;
  // % impact on equity, debt, gold over the horizon
  equity: number; debt: number; gold: number;
  probability: number; // 0-100
  icon: typeof Cloud;
  tone: "danger" | "warn" | "neutral" | "good" | "great";
};

const SCENARIOS: Scenario[] = [
  { id: "crash",   label: "Market Crash",         tagline: "Nifty -25%, global recession",        equity: -25, debt: +3,  gold: +12, probability: 8,  icon: CloudLightning, tone: "danger" },
  { id: "correct", label: "Sharp Correction",     tagline: "Nifty -10% in 3 months",              equity: -10, debt: +1,  gold: +5,  probability: 22, icon: CloudRain,      tone: "warn" },
  { id: "side",    label: "Sideways Market",      tagline: "Range-bound, low volatility",         equity: +2,  debt: +6,  gold: +2,  probability: 28, icon: Cloud,          tone: "neutral" },
  { id: "mild",    label: "Mild Bull Run",        tagline: "Steady growth, earnings beat",        equity: +12, debt: +7,  gold: +4,  probability: 24, icon: CloudSun,       tone: "good" },
  { id: "boom",    label: "Bull Market",          tagline: "Nifty +20%, FII inflows",             equity: +22, debt: +6,  gold: -2,  probability: 14, icon: Sun,            tone: "great" },
  { id: "moon",    label: "Euphoria Rally",       tagline: "Nifty +35%, mid-caps explode",        equity: +38, debt: +5,  gold: -5,  probability: 4,  icon: Sunrise,        tone: "great" },
];

// Customer portfolio composition
const PORTFOLIO = {
  total: 2486750,
  equity: 0.62, // 62% equity
  debt:   0.23,
  gold:   0.15,
};

const toneClasses: Record<Scenario["tone"], string> = {
  danger:  "border-destructive/40 bg-destructive/10 text-destructive",
  warn:    "border-amber-500/40 bg-amber-500/10 text-amber-400",
  neutral: "border-border bg-muted/40 text-muted-foreground",
  good:    "border-success/40 bg-success/10 text-success",
  great:   "border-primary/40 bg-primary/10 text-primary",
};

function fmt(n: number) {
  const abs = Math.abs(n);
  const s = abs >= 1e7 ? `₹${(abs / 1e7).toFixed(2)} Cr`
          : abs >= 1e5 ? `₹${(abs / 1e5).toFixed(2)} L`
          : `₹${Math.round(abs).toLocaleString("en-IN")}`;
  return n < 0 ? `-${s}` : s;
}

function Forecast() {
  const [activeId, setActiveId] = useState<string>("correct");
  const [horizon, setHorizon] = useState(12); // months

  const active = SCENARIOS.find((s) => s.id === activeId)!;

  const impact = useMemo(() => {
    const scale = horizon / 12;
    const eq = PORTFOLIO.total * PORTFOLIO.equity * (active.equity / 100) * scale;
    const db = PORTFOLIO.total * PORTFOLIO.debt   * (active.debt   / 100) * scale;
    const gd = PORTFOLIO.total * PORTFOLIO.gold   * (active.gold   / 100) * scale;
    const total = eq + db + gd;
    return { eq, db, gd, total, future: PORTFOLIO.total + total };
  }, [active, horizon]);

  const chart = useMemo(() => {
    const arr: { m: string; baseline: number; scenario: number }[] = [];
    for (let i = 0; i <= horizon; i++) {
      const t = i / 12;
      const baseline = PORTFOLIO.total * Math.pow(1 + 0.12, t);
      const blendedReturn =
        PORTFOLIO.equity * (active.equity / 100) +
        PORTFOLIO.debt   * (active.debt   / 100) +
        PORTFOLIO.gold   * (active.gold   / 100);
      const scenario = PORTFOLIO.total * (1 + blendedReturn * t);
      arr.push({ m: `M${i}`, baseline: Math.round(baseline), scenario: Math.round(scenario) });
    }
    return arr;
  }, [active, horizon]);

  return (
    <>
      <header className="flex items-center gap-3">
        <div className="size-12 rounded-2xl bg-primary/10 text-primary border border-primary/30 flex items-center justify-center">
          <CloudLightning className="size-6" />
        </div>
        <div>
          <h1 className="text-3xl font-display font-bold">Market Forecast</h1>
          <p className="text-sm text-muted-foreground">
            Like a weather report for your money — see what each market scenario does to your portfolio.
          </p>
        </div>
      </header>

      {/* Scenario picker — weather cards */}
      <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {SCENARIOS.map((s) => {
          const Icon = s.icon;
          const isActive = s.id === activeId;
          return (
            <button
              key={s.id}
              onClick={() => setActiveId(s.id)}
              className={`text-left p-4 rounded-2xl border transition-all ${
                isActive
                  ? "border-primary bg-primary/10 glow scale-[1.02]"
                  : "border-border bg-card hover:border-primary/40"
              }`}
            >
              <div className={`size-9 rounded-xl flex items-center justify-center border ${toneClasses[s.tone]}`}>
                <Icon className="size-5" />
              </div>
              <div className="mt-2 text-sm font-semibold leading-tight">{s.label}</div>
              <div className="text-[11px] text-muted-foreground mt-0.5 leading-snug">{s.tagline}</div>
              <div className="mt-2 flex items-center justify-between text-[11px]">
                <span className="text-muted-foreground">Likelihood</span>
                <span className="font-bold text-foreground">{s.probability}%</span>
              </div>
              <div className="mt-1 h-1 rounded-full bg-muted overflow-hidden">
                <div className="h-full" style={{ width: `${s.probability * 3}%`, background: "var(--gradient-primary)" }} />
              </div>
            </button>
          );
        })}
      </section>

      {/* Horizon control */}
      <section className="surface p-5 flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex-1">
          <div className="flex justify-between items-baseline">
            <span className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">Forecast Horizon</span>
            <span className="font-display font-bold gradient-text">{horizon} months</span>
          </div>
          <input type="range" min={3} max={36} step={1} value={horizon}
                 onChange={(e) => setHorizon(parseInt(e.target.value))}
                 className="w-full mt-2 accent-[oklch(0.72_0.18_50)]" />
        </div>
        <div className="flex gap-2">
          {[3, 6, 12, 24, 36].map((m) => (
            <button key={m} onClick={() => setHorizon(m)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                      horizon === m ? "border-primary text-primary bg-primary/10" : "border-border text-muted-foreground hover:bg-muted"
                    }`}>{m}M</button>
          ))}
        </div>
      </section>

      {/* Impact summary */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="surface p-6 space-y-4">
          <div className="flex items-center gap-3">
            <active.icon className="size-7 text-primary" />
            <div>
              <div className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">If this happens</div>
              <div className="text-xl font-display font-bold">{active.label}</div>
            </div>
          </div>

          <div className={`p-4 rounded-xl border ${impact.total >= 0 ? "border-success/40 bg-success/5" : "border-destructive/40 bg-destructive/5"}`}>
            <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
              {impact.total >= 0 ? <TrendingUp className="size-3.5 text-success" /> : <TrendingDown className="size-3.5 text-destructive" />}
              Projected impact
            </div>
            <div className={`mt-1 text-3xl font-display font-bold ${impact.total >= 0 ? "text-success" : "text-destructive"}`}>
              {fmt(impact.total)}
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              Portfolio becomes <b className="text-foreground">{fmt(impact.future)}</b> (from ₹24.86 L)
            </div>
          </div>

          <div className="space-y-2">
            {[
              { label: "Equity (62%)", v: impact.eq, color: "var(--color-primary)" },
              { label: "Debt (23%)",   v: impact.db, color: "var(--color-chart-3)" },
              { label: "Gold (15%)",   v: impact.gd, color: "var(--color-chart-4)" },
            ].map((r) => (
              <div key={r.label} className="flex items-center justify-between text-sm border-b border-border/50 pb-2">
                <span className="text-muted-foreground">{r.label}</span>
                <span className={`font-display font-bold ${r.v >= 0 ? "text-success" : "text-destructive"}`}>{fmt(r.v)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="surface p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="font-display font-bold">Portfolio path</h3>
              <p className="text-xs text-muted-foreground">Baseline expectation vs this scenario</p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-[var(--color-chart-3)]" /> Baseline</span>
              <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-primary" /> Scenario</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={chart}>
              <defs>
                <linearGradient id="fc1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="m" tick={{ fill: "var(--color-muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "var(--color-muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false}
                     tickFormatter={(v) => v >= 1e7 ? `${(v/1e7).toFixed(1)}Cr` : `${(v/1e5).toFixed(0)}L`} />
              <Tooltip contentStyle={{ background: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: 12 }}
                       formatter={(v: number) => fmt(v)} />
              <ReferenceLine y={PORTFOLIO.total} stroke="var(--color-border)" strokeDasharray="4 4" />
              <Area type="monotone" dataKey="baseline" stroke="var(--color-chart-3)" strokeWidth={2} fill="none" />
              <Area type="monotone" dataKey="scenario" stroke="var(--color-primary)" strokeWidth={2.5} fill="url(#fc1)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* AI advisory */}
      <div className="surface p-6 relative overflow-hidden">
        <div className="absolute inset-0 opacity-40" style={{ background: "var(--gradient-hero)" }} />
        <div className="relative">
          <div className="flex items-center gap-2">
            {impact.total < 0 ? <AlertTriangle className="size-5 text-amber-400" /> : <Sparkles className="size-5 text-primary" />}
            <h3 className="text-lg font-display font-bold">AI Forecast Advisory</h3>
          </div>
          <p className="text-sm text-muted-foreground mt-2 max-w-3xl">
            In a <b className="text-foreground">{active.label.toLowerCase()}</b> scenario over the next{" "}
            <b className="text-foreground">{horizon} months</b>, your portfolio could{" "}
            {impact.total >= 0 ? "gain" : "lose"}{" "}
            <b className={impact.total >= 0 ? "text-success" : "text-destructive"}>{fmt(Math.abs(impact.total))}</b>.{" "}
            {impact.total < 0
              ? "Coach suggests increasing gold allocation by 5% and adding a defensive equity hedge to soften the impact."
              : "Coach suggests booking partial profits in mid-caps and rotating into quality large-caps to lock gains."}
          </p>
        </div>
      </div>
    </>
  );
}
