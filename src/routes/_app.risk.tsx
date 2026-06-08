import { createFileRoute } from "@tanstack/react-router";
import { ShieldAlert, AlertTriangle, Activity, Layers } from "lucide-react";
import { RadialBarChart, RadialBar, ResponsiveContainer, PolarAngleAxis } from "recharts";

export const Route = createFileRoute("/_app/risk")({
  head: () => ({ meta: [{ title: "Risk Dashboard · ICICI Direct" }] }),
  component: Risk,
});

const score = [{ name: "risk", value: 58, fill: "var(--color-primary)" }];

function Risk() {
  return (
    <>
      <header>
        <h1 className="text-3xl font-display font-bold">Risk Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">Understand exposure, concentration and alignment with your risk appetite.</p>
      </header>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="surface p-6">
          <div className="flex items-center gap-2 text-muted-foreground text-xs uppercase tracking-widest font-semibold">
            <ShieldAlert className="size-4" /> Overall Risk Score
          </div>
          <div className="relative">
            <ResponsiveContainer width="100%" height={220}>
              <RadialBarChart innerRadius="70%" outerRadius="100%" data={score} startAngle={220} endAngle={-40}>
                <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
                <RadialBar background={{ fill: "var(--color-muted)" }} dataKey="value" cornerRadius={20} />
              </RadialBarChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-4xl font-display font-bold gradient-text">58</div>
              <div className="text-xs text-muted-foreground">Moderate Risk</div>
            </div>
          </div>
          <p className="text-xs text-muted-foreground text-center">Aligned with your declared risk profile (Moderate).</p>
        </div>

        <div className="surface p-6 lg:col-span-2 space-y-4">
          {[
            { icon: Activity, label: "Volatility (1Y)", value: "12.4%", note: "Lower than peer median (14.1%)", pct: 62 },
            { icon: Layers, label: "Diversification Score", value: "8.4 / 10", note: "6 asset classes · 22 sectors", pct: 84 },
            { icon: AlertTriangle, label: "Concentration", value: "Top 3 = 31%", note: "HDFC Bank, Reliance, ICICI Pru Bluechip", pct: 31 },
            { icon: ShieldAlert, label: "Risk Alignment", value: "On Target", note: "Equity 52% (target 50–60%)", pct: 92 },
          ].map((r) => (
            <div key={r.label} className="flex items-center gap-4">
              <div className="size-10 rounded-xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center shrink-0">
                <r.icon className="size-5" />
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-baseline">
                  <span className="text-sm font-semibold">{r.label}</span>
                  <span className="text-sm font-display font-bold">{r.value}</span>
                </div>
                <div className="text-xs text-muted-foreground">{r.note}</div>
                <div className="mt-2 h-1.5 rounded-full bg-muted overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${r.pct}%`, background: "var(--gradient-primary)" }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="surface p-6">
        <h3 className="text-lg font-display font-bold">Active Alerts</h3>
        <div className="mt-3 space-y-2">
          {[
            { sev: "warn", text: "Banking sector exposure is 28% — consider trimming below 25%." },
            { sev: "info", text: "Your debt allocation is below target. Add ₹85,000 to short-duration funds." },
            { sev: "ok", text: "All SIPs healthy. 18-month streak maintained." },
          ].map((a) => (
            <div key={a.text}
                 className={`p-3 rounded-lg border text-sm flex items-start gap-3 ${
                   a.sev === "warn" ? "border-warning/40 bg-warning/5 text-warning"
                   : a.sev === "info" ? "border-primary/40 bg-primary/5 text-primary"
                   : "border-success/40 bg-success/5 text-success"
                 }`}>
              <AlertTriangle className="size-4 mt-0.5 shrink-0" />
              <span className="text-foreground/90">{a.text}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
