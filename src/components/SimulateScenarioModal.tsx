import { useEffect, useMemo, useState } from "react";
import { X, TrendingUp, TrendingDown, Sparkles, Loader2, Target, Wallet, Clock, LineChart as LineIcon } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, ReferenceLine, CartesianGrid, Legend } from "recharts";
import { useServerFn } from "@tanstack/react-start";
import type { Goal } from "@/lib/store";
import { formatINR } from "@/lib/store";
import { askWealthAI } from "@/lib/ai.functions";

/* ----------------------- Finance helpers ----------------------- */
// FV of an existing lumpsum compounded annually
const fvLump = (p: number, rateAnnual: number, years: number) => p * Math.pow(1 + rateAnnual, years);

// FV of a monthly SIP (end-of-month), compounded monthly using nominal annual rate
const fvSip = (monthly: number, rateAnnual: number, years: number) => {
  const i = rateAnnual / 12;
  const n = Math.round(years * 12);
  if (i === 0) return monthly * n;
  return monthly * ((Math.pow(1 + i, n) - 1) / i);
};

// Required monthly SIP to reach a future value
const requiredSip = (fvTarget: number, currentLump: number, rateAnnual: number, years: number) => {
  const i = rateAnnual / 12;
  const n = Math.round(years * 12);
  const fvOfLump = fvLump(currentLump, rateAnnual, years);
  const need = Math.max(0, fvTarget - fvOfLump);
  if (i === 0) return need / n;
  return need / ((Math.pow(1 + i, n) - 1) / i);
};

// Probability heuristic — based on funding ratio with a soft logistic & scenario volatility tax
const goalProbability = (projected: number, required: number, volatility: number) => {
  if (required <= 0) return 99;
  const ratio = projected / required; // >1 means surplus
  // logistic around 1.0 → 50%, slope ~6, then volatility penalty
  const p = 100 / (1 + Math.exp(-6 * (ratio - 1)));
  const penalty = volatility; // 0..15
  return Math.max(2, Math.min(99, p - penalty));
};

const fmtPct = (n: number) => `${n >= 0 ? "+" : ""}${n.toFixed(1)}%`;

/* ----------------------- Scenario presets ----------------------- */
type ScenarioId = "bull" | "bear" | "inflation" | "sip" | "early" | "custom";

type Overrides = {
  returnDelta: number; // % CAGR added (e.g. +4 or -3)
  inflationDelta: number; // % added to inflation
  sipDelta: number; // ₹ added monthly
  yearShift: number; // years added (earlier = negative)
  volatility: number; // probability penalty (scenario uncertainty)
};

const SCENARIOS: { id: ScenarioId; label: string; tag: string; icon: any; o: Overrides }[] = [
  { id: "bull", label: "Bull Market", tag: "+4% CAGR", icon: TrendingUp, o: { returnDelta: 4, inflationDelta: 0, sipDelta: 0, yearShift: 0, volatility: 3 } },
  { id: "bear", label: "Bear Market", tag: "-3% CAGR", icon: TrendingDown, o: { returnDelta: -3, inflationDelta: 0, sipDelta: 0, yearShift: 0, volatility: 8 } },
  { id: "inflation", label: "High Inflation", tag: "+3% CPI", icon: LineIcon, o: { returnDelta: 0, inflationDelta: 3, sipDelta: 0, yearShift: 0, volatility: 4 } },
  { id: "sip", label: "Boost SIP", tag: "+₹10,000 / mo", icon: Wallet, o: { returnDelta: 0, inflationDelta: 0, sipDelta: 10000, yearShift: 0, volatility: 0 } },
  { id: "early", label: "Retire 5 yrs early", tag: "-5 yrs horizon", icon: Clock, o: { returnDelta: 0, inflationDelta: 0, sipDelta: 0, yearShift: -5, volatility: 6 } },
  { id: "custom", label: "Custom", tag: "Tune assumptions", icon: Target, o: { returnDelta: 0, inflationDelta: 0, sipDelta: 0, yearShift: 0, volatility: 2 } },
];

/* ----------------------- Component ----------------------- */
const BASE_RETURN = 0.12; // 12% CAGR baseline
const BASE_INFLATION = 0.05; // 5% baseline

export function SimulateScenarioModal({ goal, onClose }: { goal: Goal; onClose: () => void }) {
  const [activeId, setActiveId] = useState<ScenarioId>("bull");
  const [custom, setCustom] = useState<Overrides>({ returnDelta: 0, inflationDelta: 0, sipDelta: 0, yearShift: 0, volatility: 2 });

  const preset = SCENARIOS.find((s) => s.id === activeId)!;
  const o = activeId === "custom" ? custom : preset.o;

  const nowYear = new Date().getFullYear();
  const baseYears = Math.max(1, goal.byYear - nowYear);
  const scenYears = Math.max(1, baseYears + o.yearShift);

  const baseR = BASE_RETURN;
  const scenR = Math.max(0.01, BASE_RETURN + o.returnDelta / 100);
  const baseInfl = BASE_INFLATION;
  const scenInfl = Math.max(0, BASE_INFLATION + o.inflationDelta / 100);

  const baseSip = goal.monthlySip;
  const scenSip = Math.max(0, goal.monthlySip + o.sipDelta);

  // Inflation-adjusted target (future ₹ needed to match today's purchasing power of goal.target)
  const baseTargetFV = goal.target * Math.pow(1 + baseInfl, baseYears);
  const scenTargetFV = goal.target * Math.pow(1 + scenInfl, scenYears);

  // Projected corpus
  const baseCorpus = fvLump(goal.current, baseR, baseYears) + fvSip(baseSip, baseR, baseYears);
  const scenCorpus = fvLump(goal.current, scenR, scenYears) + fvSip(scenSip, scenR, scenYears);

  // Required SIPs to fully fund the (inflation-adjusted) goal
  const reqSipBase = requiredSip(baseTargetFV, goal.current, baseR, baseYears);
  const reqSipScen = requiredSip(scenTargetFV, goal.current, scenR, scenYears);

  // Probability
  const baseProb = goalProbability(baseCorpus, baseTargetFV, 2);
  const scenProb = goalProbability(scenCorpus, scenTargetFV, o.volatility);

  const shortfall = scenCorpus - scenTargetFV;

  // Year-by-year chart data
  const chart = useMemo(() => {
    const N = Math.max(baseYears, scenYears);
    const rows: { year: number; base: number; scen: number; target: number; baseRet: number; scenRet: number; completion: number }[] = [];
    for (let y = 0; y <= N; y++) {
      const b = y <= baseYears ? fvLump(goal.current, baseR, y) + fvSip(baseSip, baseR, y) : null as any;
      const s = y <= scenYears ? fvLump(goal.current, scenR, y) + fvSip(scenSip, scenR, y) : null as any;
      // target shown at inflation-adjusted final value (constant line); use scenario target
      rows.push({
        year: nowYear + y,
        base: b == null ? NaN : Math.round(b),
        scen: s == null ? NaN : Math.round(s),
        target: Math.round(scenTargetFV),
        baseRet: baseR * 100,
        scenRet: scenR * 100,
        completion: scenTargetFV ? Math.min(100, Math.round(((s ?? 0) / scenTargetFV) * 100)) : 0,
      });
    }
    return rows;
  }, [activeId, custom, goal, baseYears, scenYears, baseR, scenR, baseSip, scenSip, scenTargetFV, nowYear]);

  const probColor = scenProb >= 85 ? "text-success" : scenProb >= 70 ? "text-amber-400" : "text-destructive";
  const probBorder = scenProb >= 85 ? "border-success/40 bg-success/5" : scenProb >= 70 ? "border-amber-500/40 bg-amber-500/5" : "border-destructive/40 bg-destructive/5";

  /* ---------- AI advisory ---------- */
  const [insight, setInsight] = useState("");
  const [loadingAI, setLoadingAI] = useState(false);
  const ask = useServerFn(askWealthAI);

  useEffect(() => {
    let cancel = false;
    (async () => {
      setLoadingAI(true);
      try {
        const res = await ask({
          data: {
            messages: [{
              role: "user",
              content: `Goal "${goal.name}" — target ${formatINR(goal.target)} by ${goal.byYear}. Scenario: ${preset.label} (return ${(scenR*100).toFixed(1)}%, inflation ${(scenInfl*100).toFixed(1)}%, SIP ₹${scenSip.toLocaleString("en-IN")}, horizon ${scenYears} yrs). Projected corpus ${formatINR(scenCorpus,{compact:true})} vs required ${formatINR(scenTargetFV,{compact:true})} → probability ${scenProb.toFixed(0)}%. Give ONE focused 2-sentence recommendation. Be specific with ₹ amounts.`,
            }],
            context: `Indian wealth planning; SIP, equity allocation, inflation adjustment.`,
          },
        });
        if (!cancel) setInsight(res.text);
      } catch (e: any) {
        if (!cancel) setInsight(scenProb >= 85
          ? "Goal is comfortably funded. Consider gradually shifting to lower-risk assets as you approach the target year."
          : `Projected shortfall of ${formatINR(Math.abs(shortfall),{compact:true})}. Increasing SIP by ${formatINR(Math.max(1000, reqSipScen - scenSip))} or extending horizon can restore success above 85%.`);
      } finally { if (!cancel) setLoadingAI(false); }
    })();
    return () => { cancel = true; };
  }, [activeId, custom.returnDelta, custom.inflationDelta, custom.sipDelta, custom.yearShift]);

  return (
    <div className="fixed inset-0 z-50 bg-background/70 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-5xl surface p-4 sm:p-6 space-y-5 max-h-[95vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display font-bold text-xl sm:text-2xl">Goal Simulator</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              {goal.name} · Target <b className="text-foreground">{formatINR(goal.target,{compact:true})}</b> by {goal.byYear} · Current SIP ₹{goal.monthlySip.toLocaleString("en-IN")}
            </p>
          </div>
          <button onClick={onClose} className="size-9 rounded-lg border border-border flex items-center justify-center hover:bg-muted"><X className="size-4" /></button>
        </div>

        {/* Scenarios */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
          {SCENARIOS.map((s) => {
            const Icon = s.icon;
            const isActive = s.id === activeId;
            return (
              <button key={s.id} onClick={() => setActiveId(s.id)}
                      className={`text-left p-3 rounded-xl border transition-all ${isActive ? "border-primary bg-primary/10 glow" : "border-border bg-card/60 hover:border-primary/40"}`}>
                <Icon className={`size-4 ${isActive ? "text-primary" : "text-muted-foreground"}`} />
                <div className="font-semibold text-sm mt-1.5 leading-tight">{s.label}</div>
                <div className="text-[10px] text-muted-foreground mt-0.5">{s.tag}</div>
              </button>
            );
          })}
        </div>

        {/* Custom builder */}
        {activeId === "custom" && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 p-4 rounded-xl border border-border bg-muted/30">
            <Slider label="Return Δ" suffix="%" min={-8} max={10} step={0.5} v={custom.returnDelta} on={(v) => setCustom({ ...custom, returnDelta: v })} />
            <Slider label="Inflation Δ" suffix="%" min={-2} max={8} step={0.5} v={custom.inflationDelta} on={(v) => setCustom({ ...custom, inflationDelta: v })} />
            <Slider label="SIP Δ" suffix="₹" min={-20000} max={50000} step={1000} v={custom.sipDelta} on={(v) => setCustom({ ...custom, sipDelta: v })} />
            <Slider label="Years Δ" suffix="y" min={-10} max={15} step={1} v={custom.yearShift} on={(v) => setCustom({ ...custom, yearShift: v })} />
            <Slider label="Volatility" suffix="" min={0} max={15} step={1} v={custom.volatility} on={(v) => setCustom({ ...custom, volatility: v })} />
          </div>
        )}

        {/* Assumption diff strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
          <Diff label="Return" base={`${(baseR*100).toFixed(1)}%`} scen={`${(scenR*100).toFixed(1)}%`} delta={fmtPct(o.returnDelta)} good={o.returnDelta>0} />
          <Diff label="Inflation" base={`${(baseInfl*100).toFixed(1)}%`} scen={`${(scenInfl*100).toFixed(1)}%`} delta={fmtPct(o.inflationDelta)} good={o.inflationDelta<0} />
          <Diff label="Monthly SIP" base={`₹${baseSip.toLocaleString("en-IN")}`} scen={`₹${scenSip.toLocaleString("en-IN")}`} delta={`${o.sipDelta>=0?"+":""}₹${o.sipDelta.toLocaleString("en-IN")}`} good={o.sipDelta>0} />
          <Diff label="Goal year" base={`${goal.byYear}`} scen={`${nowYear + scenYears}`} delta={`${o.yearShift>=0?"+":""}${o.yearShift}y`} good={o.yearShift>=0} />
        </div>

        {/* KPI row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className={`p-4 rounded-xl border ${probBorder}`}>
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Goal Probability</div>
            <div className={`mt-1 text-3xl font-display font-bold ${probColor}`}>{scenProb.toFixed(0)}%</div>
            <div className="text-xs text-muted-foreground mt-1">Baseline {baseProb.toFixed(0)}% · {scenProb >= 85 ? "On track" : scenProb >= 70 ? "Marginal" : "At risk"}</div>
          </div>
          <div className={`p-4 rounded-xl border ${shortfall>=0?"border-success/40 bg-success/5":"border-destructive/40 bg-destructive/5"}`}>
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Projected Corpus</div>
            <div className={`mt-1 text-2xl font-display font-bold ${shortfall>=0?"text-success":"text-destructive"}`}>{formatINR(scenCorpus,{compact:true})}</div>
            <div className="text-xs text-muted-foreground mt-1">
              {shortfall>=0?"Surplus":"Shortfall"} <b className="text-foreground">{formatINR(Math.abs(shortfall),{compact:true})}</b> vs req {formatINR(scenTargetFV,{compact:true})}
            </div>
          </div>
          <div className="p-4 rounded-xl border border-border bg-card/60">
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Required SIP</div>
            <div className="mt-1 text-2xl font-display font-bold">₹{Math.round(reqSipScen).toLocaleString("en-IN")}</div>
            <div className="text-xs text-muted-foreground mt-1">
              Baseline ₹{Math.round(reqSipBase).toLocaleString("en-IN")} · Gap <b className="text-foreground">₹{Math.round(Math.max(0, reqSipScen - scenSip)).toLocaleString("en-IN")}</b>/mo
            </div>
          </div>
        </div>

        {/* Chart */}
        <div className="surface p-4">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="font-display font-bold text-sm">Corpus trajectory</h3>
              <p className="text-[11px] text-muted-foreground">Current plan vs scenario · inflation-adjusted target</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={chart}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" strokeOpacity={0.4} />
              <XAxis dataKey="year" tick={{ fill: "var(--color-muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "var(--color-muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false}
                     tickFormatter={(v) => v >= 1e7 ? `${(v/1e7).toFixed(1)}Cr` : `${(v/1e5).toFixed(0)}L`} />
              <Tooltip
                contentStyle={{ background: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: 12, fontSize: 12 }}
                formatter={(v: any, name: string) => {
                  if (name === "Target") return [formatINR(v, { compact: true }), "Target"];
                  if (name === "Current Plan") return [formatINR(v, { compact: true }), "Current Plan"];
                  if (name === "Scenario") return [formatINR(v, { compact: true }), "Scenario"];
                  return [v, name];
                }}
                labelFormatter={(yr: any, payload: any) => {
                  const row = payload?.[0]?.payload;
                  if (!row) return `${yr}`;
                  return `${yr} · Return ${row.scenRet.toFixed(1)}% · Completion ${row.completion}%`;
                }}
              />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <ReferenceLine y={scenTargetFV} stroke="var(--color-muted-foreground)" strokeDasharray="6 6" />
              <Line type="monotone" dataKey="base" name="Current Plan" stroke="#3b82f6" strokeWidth={2.2} dot={false} />
              <Line type="monotone" dataKey="scen" name="Scenario" stroke="var(--color-primary)" strokeWidth={2.5} dot={false} />
              <Line type="monotone" dataKey="target" name="Target" stroke="var(--color-muted-foreground)" strokeWidth={1.5} strokeDasharray="6 6" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* AI insight */}
        <div className="surface p-4 relative overflow-hidden">
          <div className="absolute inset-0 opacity-30" style={{ background: "var(--gradient-hero)" }} />
          <div className="relative">
            <div className="flex items-center gap-2">
              <Sparkles className="size-4 text-primary" />
              <h3 className="font-display font-bold text-sm">AI Recommendation</h3>
              <span className="text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-md bg-primary/15 text-primary border border-primary/30">Live</span>
            </div>
            {loadingAI ? (
              <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" /> Generating advice…</div>
            ) : (
              <p className="text-sm text-muted-foreground mt-2 max-w-3xl whitespace-pre-wrap">{insight}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ----------------------- Bits ----------------------- */
function Diff({ label, base, scen, delta, good }: { label: string; base: string; scen: string; delta: string; good: boolean }) {
  return (
    <div className="p-3 rounded-xl border border-border bg-card/60">
      <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">{label}</div>
      <div className="mt-1 flex items-baseline gap-2">
        <span className="text-sm font-bold">{scen}</span>
        <span className="text-[10px] text-muted-foreground">from {base}</span>
      </div>
      <div className={`text-[10px] font-semibold mt-0.5 ${good ? "text-success" : "text-destructive"}`}>{delta}</div>
    </div>
  );
}

function Slider({ label, suffix, min, max, step, v, on }: { label: string; suffix: string; min: number; max: number; step: number; v: number; on: (v: number) => void }) {
  return (
    <label className="block">
      <div className="flex justify-between items-baseline">
        <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">{label}</span>
        <span className="text-xs font-bold gradient-text">{v.toLocaleString("en-IN")}{suffix}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={v} onChange={(e) => on(+e.target.value)} className="w-full mt-1 accent-[oklch(0.72_0.18_50)]" />
    </label>
  );
}
