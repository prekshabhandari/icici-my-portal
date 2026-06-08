import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts";
import { FlaskConical, Sparkles } from "lucide-react";

export const Route = createFileRoute("/_app/simulator")({
  head: () => ({ meta: [{ title: "What-If Simulator · ICICI Direct" }] }),
  component: Simulator,
});

function Simulator() {
  const [sip, setSip] = useState(35000);
  const [years, setYears] = useState(20);
  const [ret, setRet] = useState(12);
  const [equity, setEquity] = useState(60);

  const data = useMemo(() => {
    const arr: { y: string; corpus: number; invested: number }[] = [];
    const r = ret / 100 / 12;
    let corpus = 0;
    for (let m = 1; m <= years * 12; m++) {
      corpus = (corpus + sip) * (1 + r);
      if (m % 6 === 0) {
        arr.push({
          y: `Y${Math.ceil(m / 12)}`,
          corpus: Math.round(corpus),
          invested: sip * m,
        });
      }
    }
    return arr;
  }, [sip, years, ret]);

  const future = data.at(-1)?.corpus ?? 0;
  const invested = data.at(-1)?.invested ?? 0;
  const gain = future - invested;

  const fmt = (n: number) =>
    n >= 1e7 ? `₹${(n / 1e7).toFixed(2)} Cr`
    : n >= 1e5 ? `₹${(n / 1e5).toFixed(1)} L`
    : `₹${n.toLocaleString("en-IN")}`;

  return (
    <>
      <header className="flex items-center gap-3">
        <div className="size-12 rounded-2xl bg-primary/10 text-primary border border-primary/30 flex items-center justify-center">
          <FlaskConical className="size-6" />
        </div>
        <div>
          <h1 className="text-3xl font-display font-bold">What-If Simulator</h1>
          <p className="text-sm text-muted-foreground">Test scenarios — SIP, horizon, allocation and expected returns.</p>
        </div>
      </header>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="surface p-6 space-y-6">
          {[
            { label: "Monthly SIP", value: sip, min: 1000, max: 200000, step: 1000, set: setSip, fmt: (v: number) => `₹${v.toLocaleString("en-IN")}` },
            { label: "Investment Horizon", value: years, min: 1, max: 40, step: 1, set: setYears, fmt: (v: number) => `${v} years` },
            { label: "Expected Return", value: ret, min: 4, max: 20, step: 0.5, set: setRet, fmt: (v: number) => `${v}% p.a.` },
            { label: "Equity Allocation", value: equity, min: 0, max: 100, step: 5, set: setEquity, fmt: (v: number) => `${v}% equity / ${100 - v}% debt` },
          ].map((s) => (
            <div key={s.label}>
              <div className="flex justify-between items-baseline">
                <span className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">{s.label}</span>
                <span className="font-display font-bold gradient-text">{s.fmt(s.value)}</span>
              </div>
              <input
                type="range" min={s.min} max={s.max} step={s.step} value={s.value}
                onChange={(e) => s.set(parseFloat(e.target.value))}
                className="w-full mt-2 accent-[oklch(0.72_0.18_50)]"
              />
            </div>
          ))}
        </div>

        <div className="surface p-6 lg:col-span-2">
          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="p-4 rounded-xl border border-primary/30 bg-primary/5">
              <div className="text-[11px] uppercase tracking-widest text-muted-foreground">Future Corpus</div>
              <div className="text-2xl font-display font-bold gradient-text mt-1">{fmt(future)}</div>
            </div>
            <div className="p-4 rounded-xl border border-border">
              <div className="text-[11px] uppercase tracking-widest text-muted-foreground">Total Invested</div>
              <div className="text-2xl font-display font-bold mt-1">{fmt(invested)}</div>
            </div>
            <div className="p-4 rounded-xl border border-success/30 bg-success/5">
              <div className="text-[11px] uppercase tracking-widest text-muted-foreground">Wealth Gain</div>
              <div className="text-2xl font-display font-bold text-success mt-1">{fmt(gain)}</div>
            </div>
          </div>

          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={data}>
              <defs>
                <linearGradient id="sg1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.6} />
                  <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="y" tick={{ fill: "var(--color-muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "var(--color-muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false}
                     tickFormatter={(v) => v >= 1e7 ? `${(v/1e7).toFixed(1)}Cr` : `${(v/1e5).toFixed(0)}L`} />
              <Tooltip contentStyle={{ background: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: 12 }}
                       formatter={(v: number) => fmt(v)} />
              <Area type="monotone" dataKey="invested" stroke="var(--color-chart-3)" strokeWidth={2} fill="none" />
              <Area type="monotone" dataKey="corpus" stroke="var(--color-primary)" strokeWidth={2.5} fill="url(#sg1)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      <div className="surface p-6 relative overflow-hidden">
        <div className="absolute inset-0 opacity-40" style={{ background: "var(--gradient-hero)" }} />
        <div className="relative">
          <div className="flex items-center gap-2">
            <Sparkles className="size-5 text-primary" />
            <h3 className="text-lg font-display font-bold">AI Recommendation</h3>
          </div>
          <p className="text-sm text-muted-foreground mt-2 max-w-3xl">
            With <b className="text-foreground">{fmt(sip)}</b> per month over <b className="text-foreground">{years} years</b> at
            <b className="text-foreground"> {ret}%</b> expected return, you'll build <b className="text-primary">{fmt(future)}</b>.
            Increasing SIP by ₹5,000 could grow your corpus by another <b className="text-success">{fmt(((future / sip) * 5000))}</b>.
            Your wealth score impact: <b className="text-success">+4 points</b>.
          </p>
        </div>
      </div>
    </>
  );
}
