import { useMemo, useState } from "react";
import { X, TrendingUp, TrendingDown } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts";
import type { Goal } from "@/lib/store";
import { formatINR } from "@/lib/store";

type Scenario = {
  id: string;
  label: string;
  desc: string;
  returnDelta: number; // delta % over default 12% annual
  sipDelta: number; // extra monthly SIP
  yearShift: number; // earlier(-) / later(+) target year
};

const SCENARIOS: Scenario[] = [
  { id: "up", label: "Market Up 10%", desc: "Bull year — equities outperform", returnDelta: 4, sipDelta: 0, yearShift: 0 },
  { id: "down", label: "Market Down 15%", desc: "Correction — defensive year", returnDelta: -7, sipDelta: 0, yearShift: 0 },
  { id: "infl", label: "High Inflation", desc: "Real returns squeezed by 3%", returnDelta: -3, sipDelta: 0, yearShift: 0 },
  { id: "sip", label: "+₹10,000 monthly SIP", desc: "Boost contributions", returnDelta: 0, sipDelta: 10000, yearShift: 0 },
  { id: "early", label: "Retire 5 yrs early", desc: "Compress timeline by 5 years", returnDelta: 0, sipDelta: 0, yearShift: -5 },
  { id: "custom", label: "Custom", desc: "Tune return / SIP / horizon", returnDelta: 0, sipDelta: 0, yearShift: 0 },
];

export function SimulateScenarioModal({ goal, onClose }: { goal: Goal; onClose: () => void }) {
  const [active, setActive] = useState<Scenario>(SCENARIOS[0]);
  const [custom, setCustom] = useState({ returnDelta: 0, sipDelta: 0, yearShift: 0 });

  const eff = active.id === "custom" ? { ...active, ...custom } : active;
  const baseReturn = 0.12; // 12% baseline
  const yearsToGoal = Math.max(1, goal.byYear + eff.yearShift - new Date().getFullYear());
  const monthly = goal.monthlySip + eff.sipDelta;
  const r = baseReturn + eff.returnDelta / 100;

  const projection = useMemo(() => {
    const arr: { y: string; base: number; scen: number; target: number }[] = [];
    let base = goal.current, scen = goal.current;
    for (let i = 0; i <= yearsToGoal; i++) {
      arr.push({ y: `${new Date().getFullYear() + i}`, base: Math.round(base), scen: Math.round(scen), target: goal.target });
      base = base * (1 + baseReturn) + goal.monthlySip * 12;
      scen = scen * (1 + r) + monthly * 12;
    }
    return arr;
  }, [active, custom, yearsToGoal, monthly, r, goal]);

  const finalScen = projection[projection.length - 1].scen;
  const delta = finalScen - goal.target;
  const onTrack = finalScen >= goal.target;

  return (
    <div className="fixed inset-0 z-50 bg-background/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-3xl surface p-6 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display font-bold text-xl">Simulate Scenario</h2>
            <p className="text-xs text-muted-foreground">Goal: {goal.name} · Target {formatINR(goal.target, { compact: true })} by {goal.byYear}</p>
          </div>
          <button onClick={onClose} className="size-8 rounded-lg border border-border flex items-center justify-center"><X className="size-4" /></button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {SCENARIOS.map((s) => (
            <button key={s.id} onClick={() => setActive(s)}
                    className={`text-left p-3 rounded-xl border transition ${active.id === s.id ? "border-primary bg-primary/10" : "border-border hover:border-primary/40"}`}>
              <div className="font-semibold text-sm">{s.label}</div>
              <div className="text-[11px] text-muted-foreground">{s.desc}</div>
            </button>
          ))}
        </div>

        {active.id === "custom" && (
          <div className="grid grid-cols-3 gap-3 p-3 rounded-xl border border-border bg-muted/30">
            <NumField label="Return Δ %" v={custom.returnDelta} on={(v) => setCustom({ ...custom, returnDelta: v })} />
            <NumField label="Extra SIP ₹" v={custom.sipDelta} on={(v) => setCustom({ ...custom, sipDelta: v })} />
            <NumField label="Years Δ" v={custom.yearShift} on={(v) => setCustom({ ...custom, yearShift: v })} />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 surface p-4">
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={projection}>
                <defs>
                  <linearGradient id="sc1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="y" tick={{ fill: "var(--color-muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "var(--color-muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v / 1e5).toFixed(0)}L`} />
                <Tooltip contentStyle={{ background: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: 12 }} formatter={(v: number) => formatINR(v, { compact: true })} />
                <Area type="monotone" dataKey="base" stroke="var(--color-chart-3)" strokeWidth={2} fill="none" />
                <Area type="monotone" dataKey="scen" stroke="var(--color-primary)" strokeWidth={2.5} fill="url(#sc1)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-3">
            <div className={`p-4 rounded-xl border ${onTrack ? "border-success/40 bg-success/5" : "border-destructive/40 bg-destructive/5"}`}>
              <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
                {onTrack ? <TrendingUp className="size-3.5 text-success" /> : <TrendingDown className="size-3.5 text-destructive" />}
                Projected Corpus by {projection[projection.length - 1].y}
              </div>
              <div className={`mt-1 text-2xl font-display font-bold ${onTrack ? "text-success" : "text-destructive"}`}>
                {formatINR(finalScen, { compact: true })}
              </div>
              <div className="text-xs text-muted-foreground">
                {onTrack ? "Surplus" : "Shortfall"} of <b className="text-foreground">{formatINR(Math.abs(delta), { compact: true })}</b>
              </div>
            </div>
            <div className="p-3 rounded-xl border border-border bg-card/60 text-xs space-y-1">
              <Row k="Effective return" v={`${(r * 100).toFixed(1)}% / yr`} />
              <Row k="Monthly contribution" v={`₹${monthly.toLocaleString("en-IN")}`} />
              <Row k="Timeline" v={`${yearsToGoal} yrs`} />
              <Row k="Goal completion" v={`${Math.min(100, Math.round((finalScen / goal.target) * 100))}%`} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return <div className="flex justify-between"><span className="text-muted-foreground">{k}</span><span className="font-semibold">{v}</span></div>;
}
function NumField({ label, v, on }: { label: string; v: number; on: (v: number) => void }) {
  return (
    <label className="block">
      <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">{label}</span>
      <input type="number" value={v} onChange={(e) => on(+e.target.value)} className="w-full mt-1 bg-muted/40 border border-border rounded-lg px-2 py-1.5 text-sm outline-none focus:border-primary/50" />
    </label>
  );
}
