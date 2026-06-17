import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip, ReferenceLine } from "recharts";
import { CloudLightning, CloudRain, Cloud, CloudSun, Sun, Sunrise, TrendingUp, TrendingDown, AlertTriangle, Sparkles, Loader2 } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { askWealthAI } from "@/lib/ai.functions";
import { useQuotes } from "@/hooks/useMarket";
import { useWealth, selectPortfolioStats, formatINR } from "@/lib/store";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/simulator")({
  head: () => ({ meta: [{ title: "Market Forecast · ICICI Direct" }] }),
  component: Forecast,
});

type Scenario = {
  id: string; label: string; tagline: string; outlook: "Bearish" | "Cautious" | "Neutral" | "Bullish" | "Very Bullish";
  equity: number; debt: number; gold: number; probability: number; icon: typeof Cloud;
  tone: "danger" | "warn" | "neutral" | "good" | "great";
};

const SCENARIOS: Scenario[] = [
  { id: "crash",   label: "Market Crash",     tagline: "Nifty -25%, global recession",   outlook: "Bearish",     equity: -25, debt: +3, gold: +12, probability: 8,  icon: CloudLightning, tone: "danger" },
  { id: "correct", label: "Sharp Correction", tagline: "Nifty -10% in 3 months",         outlook: "Cautious",    equity: -10, debt: +1, gold: +5,  probability: 22, icon: CloudRain,      tone: "warn" },
  { id: "side",    label: "Sideways",         tagline: "Range-bound, low volatility",    outlook: "Neutral",     equity: +2,  debt: +6, gold: +2,  probability: 28, icon: Cloud,          tone: "neutral" },
  { id: "mild",    label: "Mild Bull Run",    tagline: "Steady growth, earnings beat",   outlook: "Bullish",     equity: +12, debt: +7, gold: +4,  probability: 24, icon: CloudSun,       tone: "good" },
  { id: "boom",    label: "Bull Market",      tagline: "Nifty +20%, FII inflows",        outlook: "Very Bullish",equity: +22, debt: +6, gold: -2,  probability: 14, icon: Sun,            tone: "great" },
  { id: "moon",    label: "Euphoria Rally",   tagline: "Nifty +35%, mid-caps explode",   outlook: "Very Bullish",equity: +38, debt: +5, gold: -5,  probability: 4,  icon: Sunrise,        tone: "great" },
];

const toneClasses: Record<Scenario["tone"], string> = {
  danger: "border-destructive/40 bg-destructive/10 text-destructive",
  warn:   "border-amber-500/40 bg-amber-500/10 text-amber-400",
  neutral:"border-border bg-muted/40 text-muted-foreground",
  good:   "border-success/40 bg-success/10 text-success",
  great:  "border-primary/40 bg-primary/10 text-primary",
};

function fmt(n: number) {
  const abs = Math.abs(n);
  const s = abs >= 1e7 ? `₹${(abs/1e7).toFixed(2)} Cr` : abs >= 1e5 ? `₹${(abs/1e5).toFixed(2)} L` : `₹${Math.round(abs).toLocaleString("en-IN")}`;
  return n < 0 ? `-${s}` : s;
}

function Forecast() {
  const state = useWealth();
  const stats = selectPortfolioStats(state);
  const { data: indices } = useQuotes(["^NSEI", "^BSESN", "^NSEBANK"], 30000);
  const nifty = indices?.find((q) => q.symbol === "^NSEI");

  const [activeId, setActiveId] = useState("correct");
  const [horizon, setHorizon] = useState(12);
  const active = SCENARIOS.find((s) => s.id === activeId)!;

  // Live confidence: derive from Nifty momentum
  const confidence = useMemo(() => {
    if (!nifty) return 65;
    const mom = nifty.changePct;
    if (active.equity > 0) return Math.max(20, Math.min(95, 50 + mom * 5));
    return Math.max(20, Math.min(95, 50 - mom * 5));
  }, [nifty, active]);

  const equityWeight = stats.current ? ((stats.byType.Stock ?? 0) + (stats.byType.ETF ?? 0) + (stats.byType.MF ?? 0)) / stats.current : 0.62;
  const debtWeight = stats.current ? ((stats.byType.Bond ?? 0) + (stats.byType.NPS ?? 0) + (stats.byType.Cash ?? 0)) / stats.current : 0.23;
  const goldWeight = stats.current ? (stats.byType.Gold ?? 0) / stats.current : 0.15;

  const impact = useMemo(() => {
    const scale = horizon / 12;
    const base = stats.current || 2486750;
    const eq = base * equityWeight * (active.equity / 100) * scale;
    const db = base * debtWeight * (active.debt / 100) * scale;
    const gd = base * goldWeight * (active.gold / 100) * scale;
    const total = eq + db + gd;
    return { eq, db, gd, total, future: base + total, base };
  }, [active, horizon, stats, equityWeight, debtWeight, goldWeight]);

  const chart = useMemo(() => {
    const arr: { m: string; baseline: number; scenario: number }[] = [];
    for (let i = 0; i <= horizon; i++) {
      const t = i / 12;
      const baseline = impact.base * Math.pow(1.12, t);
      const blended = equityWeight * (active.equity / 100) + debtWeight * (active.debt / 100) + goldWeight * (active.gold / 100);
      const scenario = impact.base * (1 + blended * t);
      arr.push({ m: `M${i}`, baseline: Math.round(baseline), scenario: Math.round(scenario) });
    }
    return arr;
  }, [active, horizon, impact, equityWeight, debtWeight, goldWeight]);

  // AI reasoning
  const [reason, setReason] = useState<string>("");
  const [reasonLoading, setReasonLoading] = useState(false);
  const ask = useServerFn(askWealthAI);

  useEffect(() => {
    let cancel = false;
    (async () => {
      setReasonLoading(true);
      try {
        const niftyCtx = nifty ? `Live Nifty 50 ${nifty.price.toFixed(0)} (${nifty.changePct >= 0 ? "+" : ""}${nifty.changePct.toFixed(2)}% today)` : "Nifty data unavailable";
        const res = await ask({
          data: {
            messages: [{
              role: "user",
              content: `In 2 short paragraphs (max 120 words), explain WHY a "${active.label}" scenario (${active.outlook}) over ${horizon} months is plausible given current Indian markets. Mention specific triggers (rates, FII flows, earnings, geopolitics). Then recommend ONE concrete portfolio action for me. Be specific with numbers.`,
            }],
            context: `${niftyCtx}. My portfolio ${formatINR(stats.current,{compact:true})}, mix Equity ${(equityWeight*100).toFixed(0)}% / Debt ${(debtWeight*100).toFixed(0)}% / Gold ${(goldWeight*100).toFixed(0)}%.`,
          },
        });
        if (!cancel) setReason(res.text);
      } catch (e: any) {
        if (!cancel) setReason(`Forecast reasoning unavailable: ${e?.message ?? "AI offline"}`);
      } finally { if (!cancel) setReasonLoading(false); }
    })();
    return () => { cancel = true; };
  }, [activeId, horizon]);

  const refreshReason = () => { setReason(""); setActiveId((id) => id); toast.message("Regenerating forecast…"); };

  return (
    <>
      <header className="flex items-center gap-3">
        <div className="size-12 rounded-2xl bg-primary/10 text-primary border border-primary/30 flex items-center justify-center"><CloudLightning className="size-6" /></div>
        <div>
          <h1 className="text-3xl font-display font-bold">Market Forecast</h1>
          <p className="text-sm text-muted-foreground">AI weather report for your money — powered by live Nifty/Sensex data.</p>
        </div>
      </header>

      {/* Live indices strip */}
      <section className="surface p-4 grid grid-cols-3 gap-4">
        {(indices ?? []).map((q) => (
          <div key={q.symbol}>
            <div className="text-[11px] uppercase tracking-widest text-muted-foreground font-semibold">{q.name || q.symbol}</div>
            <div className="text-xl font-display font-bold mt-1">{q.price.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</div>
            <div className={`text-xs font-semibold ${q.changePct >= 0 ? "text-success" : "text-destructive"}`}>
              {q.changePct >= 0 ? "+" : ""}{q.changePct.toFixed(2)}% today
            </div>
          </div>
        ))}
      </section>

      {/* Scenario cards */}
      <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {SCENARIOS.map((s) => {
          const Icon = s.icon;
          const isActive = s.id === activeId;
          return (
            <button key={s.id} onClick={() => setActiveId(s.id)}
                    className={`text-left p-4 rounded-2xl border transition-all ${isActive ? "border-primary bg-primary/10 glow scale-[1.02]" : "border-border bg-card hover:border-primary/40"}`}>
              <div className={`size-9 rounded-xl flex items-center justify-center border ${toneClasses[s.tone]}`}><Icon className="size-5" /></div>
              <div className="mt-2 text-sm font-semibold leading-tight">{s.label}</div>
              <div className="text-[11px] text-muted-foreground mt-0.5">{s.tagline}</div>
              <div className="mt-2 flex items-center justify-between text-[11px]">
                <span className="text-muted-foreground">Likelihood</span>
                <span className="font-bold">{s.probability}%</span>
              </div>
              <div className="mt-1 h-1 rounded-full bg-muted overflow-hidden">
                <div className="h-full" style={{ width: `${s.probability * 3}%`, background: "var(--gradient-primary)" }} />
              </div>
            </button>
          );
        })}
      </section>

      {/* Horizon */}
      <section className="surface p-5 flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex-1">
          <div className="flex justify-between items-baseline">
            <span className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">Forecast Horizon</span>
            <span className="font-display font-bold gradient-text">{horizon} months</span>
          </div>
          <input type="range" min={3} max={36} step={1} value={horizon} onChange={(e) => setHorizon(+e.target.value)} className="w-full mt-2 accent-[oklch(0.72_0.18_50)]" />
        </div>
        <div className="flex gap-2">
          {[3, 6, 12, 24, 36].map((m) => (
            <button key={m} onClick={() => setHorizon(m)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${horizon === m ? "border-primary text-primary bg-primary/10" : "border-border text-muted-foreground hover:bg-muted"}`}>{m}M</button>
          ))}
        </div>
      </section>

      {/* Impact + chart */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="surface p-6 space-y-4">
          <div className="flex items-center gap-3">
            <active.icon className="size-7 text-primary" />
            <div>
              <div className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">Outlook</div>
              <div className="text-xl font-display font-bold">{active.outlook}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="p-3 rounded-xl border border-border bg-card/60">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Confidence</div>
              <div className="text-lg font-display font-bold text-primary">{confidence.toFixed(0)}%</div>
            </div>
            <div className="p-3 rounded-xl border border-border bg-card/60">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Risk Level</div>
              <div className={`text-lg font-display font-bold ${active.tone === "danger" ? "text-destructive" : active.tone === "warn" ? "text-amber-400" : "text-success"}`}>
                {active.tone === "danger" ? "Very High" : active.tone === "warn" ? "High" : active.tone === "neutral" ? "Moderate" : "Low"}
              </div>
            </div>
          </div>

          <div className={`p-4 rounded-xl border ${impact.total >= 0 ? "border-success/40 bg-success/5" : "border-destructive/40 bg-destructive/5"}`}>
            <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
              {impact.total >= 0 ? <TrendingUp className="size-3.5 text-success" /> : <TrendingDown className="size-3.5 text-destructive" />}
              Projected impact
            </div>
            <div className={`mt-1 text-3xl font-display font-bold ${impact.total >= 0 ? "text-success" : "text-destructive"}`}>{fmt(impact.total)}</div>
            <div className="text-xs text-muted-foreground mt-1">Portfolio becomes <b className="text-foreground">{fmt(impact.future)}</b></div>
          </div>
        </div>

        <div className="surface p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <div><h3 className="font-display font-bold">Portfolio path</h3><p className="text-xs text-muted-foreground">Baseline vs scenario</p></div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-[var(--color-chart-3)]" /> Baseline</span>
              <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-primary" /> Scenario</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={chart}>
              <defs>
                <linearGradient id="fc1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="m" tick={{ fill: "var(--color-muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "var(--color-muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => v >= 1e7 ? `${(v/1e7).toFixed(1)}Cr` : `${(v/1e5).toFixed(0)}L`} />
              <Tooltip contentStyle={{ background: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: 12 }} formatter={(v: number) => fmt(v)} />
              <ReferenceLine y={impact.base} stroke="var(--color-border)" strokeDasharray="4 4" />
              <Area type="monotone" dataKey="baseline" stroke="var(--color-chart-3)" strokeWidth={2} fill="none" />
              <Area type="monotone" dataKey="scenario" stroke="var(--color-primary)" strokeWidth={2.5} fill="url(#fc1)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* AI advisory — dynamic */}
      <div className="surface p-6 relative overflow-hidden">
        <div className="absolute inset-0 opacity-40" style={{ background: "var(--gradient-hero)" }} />
        <div className="relative">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {impact.total < 0 ? <AlertTriangle className="size-5 text-amber-400" /> : <Sparkles className="size-5 text-primary" />}
              <h3 className="text-lg font-display font-bold">AI Forecast Advisory</h3>
              <span className="text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-md bg-primary/15 text-primary border border-primary/30">Live</span>
            </div>
            <button onClick={refreshReason} disabled={reasonLoading} className="text-xs px-3 py-1 rounded-lg border border-border hover:bg-muted disabled:opacity-50">Regenerate</button>
          </div>
          {reasonLoading ? (
            <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" /> Generating AI forecast…</div>
          ) : (
            <p className="text-sm text-muted-foreground mt-3 max-w-3xl whitespace-pre-wrap">{reason}</p>
          )}
        </div>
      </div>
    </>
  );
}
