import { Activity, TrendingUp, TrendingDown, Wallet, Target, Flame, Sparkles } from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip,
  PieChart as RePieChart, Pie, Cell, BarChart, Bar, RadialBarChart, RadialBar,
} from "recharts";

const fmtINR = (n: number) =>
  "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 0 });

export function Kpi({
  label, value, delta, icon: Icon, positive = true, sub,
}: {
  label: string; value: string; delta?: string; icon: any; positive?: boolean; sub?: string;
}) {
  return (
    <div className="surface p-5 relative overflow-hidden group">
      <div className="absolute -top-12 -right-12 size-32 rounded-full bg-primary/10 blur-2xl group-hover:bg-primary/20 transition" />
      <div className="flex items-center justify-between relative">
        <div className="text-[11px] uppercase tracking-widest text-muted-foreground font-semibold">{label}</div>
        <div className="size-9 rounded-lg flex items-center justify-center bg-primary/10 text-primary border border-primary/20">
          <Icon className="size-4" />
        </div>
      </div>
      <div className="mt-3 text-2xl font-display font-bold">{value}</div>
      <div className="mt-1 flex items-center gap-2 text-xs">
        {delta && (
          <span className={`inline-flex items-center gap-1 font-medium ${positive ? "text-success" : "text-destructive"}`}>
            {positive ? <TrendingUp className="size-3" /> : <TrendingDown className="size-3" />}
            {delta}
          </span>
        )}
        {sub && <span className="text-muted-foreground">{sub}</span>}
      </div>
    </div>
  );
}

const growthData = Array.from({ length: 24 }, (_, i) => ({
  m: ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][i % 12] + (i < 12 ? "'25" : "'26"),
  value: 4_50_000 + i * 35_000 + Math.sin(i / 2) * 60_000 + Math.random() * 25_000,
  invested: 4_00_000 + i * 25_000,
}));

const allocationData = [
  { name: "Stocks", value: 38, color: "var(--color-chart-1)" },
  { name: "Mutual Funds", value: 27, color: "var(--color-chart-2)" },
  { name: "ETFs", value: 12, color: "var(--color-chart-3)" },
  { name: "Bonds & FD", value: 11, color: "var(--color-chart-4)" },
  { name: "NPS", value: 7, color: "var(--color-chart-5)" },
  { name: "Gold/Commodities", value: 5, color: "oklch(0.65 0.15 200)" },
];

const ringsData = [
  { name: "Discipline", value: 88, fill: "var(--color-chart-1)" },
  { name: "Goals", value: 72, fill: "var(--color-chart-2)" },
  { name: "Diversification", value: 81, fill: "var(--color-chart-3)" },
];

export function PortfolioGrowthCard() {
  return (
    <div className="surface p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-display font-bold">Portfolio Growth</h3>
          <p className="text-xs text-muted-foreground">Invested vs current value · 24 months</p>
        </div>
        <div className="flex gap-1.5 text-[11px]">
          {["1M","3M","6M","1Y","ALL"].map((t, i) => (
            <button key={t} className={`px-2.5 py-1 rounded-md border ${i === 3 ? "border-primary/40 bg-primary/10 text-primary" : "border-border text-muted-foreground hover:text-foreground"}`}>{t}</button>
          ))}
        </div>
      </div>
      <ResponsiveContainer width="100%" height={260}>
        <AreaChart data={growthData}>
          <defs>
            <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.5} />
              <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-chart-3)" stopOpacity={0.3} />
              <stop offset="100%" stopColor="var(--color-chart-3)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="m" tick={{ fill: "var(--color-muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} interval={2} />
          <YAxis tick={{ fill: "var(--color-muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${(v/100000).toFixed(1)}L`} />
          <Tooltip contentStyle={{ background: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: 12 }} />
          <Area type="monotone" dataKey="invested" stroke="var(--color-chart-3)" strokeWidth={2} fill="url(#g2)" />
          <Area type="monotone" dataKey="value" stroke="var(--color-primary)" strokeWidth={2.5} fill="url(#g1)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function AllocationDonut() {
  return (
    <div className="surface p-5 sm:p-6">
      <h3 className="text-lg font-display font-bold">Asset Allocation</h3>
      <p className="text-xs text-muted-foreground">Across all product classes</p>
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
        <ResponsiveContainer width="100%" height={200}>
          <RePieChart>
            <Pie data={allocationData} dataKey="value" innerRadius={55} outerRadius={85} paddingAngle={3} stroke="none">
              {allocationData.map((d) => <Cell key={d.name} fill={d.color} />)}
            </Pie>
            <Tooltip contentStyle={{ background: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: 12 }} />
          </RePieChart>
        </ResponsiveContainer>
        <div className="space-y-1.5 text-xs">
          {allocationData.map((d) => (
            <div key={d.name} className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 min-w-0">
                <span className="size-2.5 rounded-sm shrink-0" style={{ background: d.color }} />
                <span className="text-muted-foreground truncate">{d.name}</span>
              </span>
              <span className="font-semibold shrink-0">{d.value}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function WealthRingsCard() {
  return (
    <div className="surface p-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-display font-bold flex items-center gap-2">
            Wealth Rings <Flame className="size-4 text-primary" />
          </h3>
          <p className="text-xs text-muted-foreground">Close your rings every month</p>
        </div>
        <div className="text-right">
          <div className="text-[11px] uppercase tracking-widest text-muted-foreground">SIP Streak</div>
          <div className="text-xl font-display font-bold gradient-text">18 mo 🔥</div>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <RadialBarChart innerRadius="35%" outerRadius="100%" data={ringsData} startAngle={90} endAngle={-270}>
          <RadialBar background={{ fill: "var(--color-muted)" }} dataKey="value" cornerRadius={10} />
        </RadialBarChart>
      </ResponsiveContainer>
      <div className="grid grid-cols-3 gap-2 text-center text-xs -mt-4">
        {ringsData.map((r) => (
          <div key={r.name}>
            <div className="font-display font-bold text-base" style={{ color: r.fill }}>{r.value}%</div>
            <div className="text-muted-foreground">{r.name}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

const holdings = [
  { name: "HDFC Bank", type: "Stock", qty: 120, value: 198_400, pl: 12.4 },
  { name: "ICICI Prudential Bluechip", type: "MF", qty: 1850, value: 142_600, pl: 18.7 },
  { name: "Reliance Industries", type: "Stock", qty: 60, value: 156_900, pl: -3.2 },
  { name: "Nippon India ETF Nifty BeES", type: "ETF", qty: 420, value: 98_750, pl: 9.1 },
  { name: "SGB 2024-IX", type: "Gold", qty: 25, value: 174_000, pl: 22.6 },
  { name: "NPS Tier 1 — LC50", type: "NPS", qty: 1, value: 215_300, pl: 11.8 },
];

export function HoldingsTable() {
  return (
    <div className="surface p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-display font-bold">Top Holdings</h3>
          <p className="text-xs text-muted-foreground">Best contributors to your portfolio</p>
        </div>
        <button className="text-xs text-primary hover:underline">View all →</button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-[11px] uppercase tracking-widest text-muted-foreground border-b border-border">
              <th className="text-left py-2.5 font-semibold">Instrument</th>
              <th className="text-left font-semibold">Class</th>
              <th className="text-right font-semibold">Qty</th>
              <th className="text-right font-semibold">Value</th>
              <th className="text-right font-semibold">P/L %</th>
            </tr>
          </thead>
          <tbody>
            {holdings.map((h) => (
              <tr key={h.name} className="border-b border-border/40 hover:bg-muted/40 transition">
                <td className="py-3 font-medium">{h.name}</td>
                <td><span className="text-[10px] px-2 py-0.5 rounded-md bg-muted text-muted-foreground uppercase tracking-wider">{h.type}</span></td>
                <td className="text-right text-muted-foreground">{h.qty}</td>
                <td className="text-right font-semibold">{fmtINR(h.value)}</td>
                <td className={`text-right font-semibold ${h.pl >= 0 ? "text-success" : "text-destructive"}`}>
                  {h.pl >= 0 ? "+" : ""}{h.pl}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const returnsData = [
  { c: "Stocks", r: 18.4 }, { c: "MF", r: 14.2 }, { c: "ETF", r: 11.6 },
  { c: "Bonds", r: 7.2 }, { c: "NPS", r: 9.8 }, { c: "Gold", r: 16.9 },
];

export function ReturnsByClass() {
  return (
    <div className="surface p-6">
      <h3 className="text-lg font-display font-bold">Returns by Asset Class</h3>
      <p className="text-xs text-muted-foreground">XIRR % · trailing 12 months</p>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={returnsData}>
          <XAxis dataKey="c" tick={{ fill: "var(--color-muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: "var(--color-muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={{ background: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: 12 }} />
          <Bar dataKey="r" radius={[8,8,0,0]}>
            {returnsData.map((_, i) => (
              <Cell key={i} fill={`var(--color-chart-${(i % 5) + 1})`} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function AICoachStrip() {
  const tips = [
    { icon: Sparkles, title: "Boost SIP by ₹3,000/mo", body: "Hit your retirement goal 4 years earlier — by 2044 instead of 2048." },
    { icon: Activity, title: "Rebalance suggested", body: "Equity is 11% above target. Move ₹85,000 to short-duration debt." },
    { icon: Target, title: "New goal opportunity", body: "Your surplus supports a ₹25L Education goal by 2034." },
  ];
  return (
    <div className="surface p-6 relative overflow-hidden">
      <div className="absolute inset-0 opacity-50" style={{ background: "var(--gradient-hero)" }} />
      <div className="relative">
        <div className="flex items-center gap-2">
          <Sparkles className="size-4 text-primary" />
          <h3 className="text-lg font-display font-bold">AI Wealth Coach</h3>
          <span className="text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-md bg-primary/15 text-primary border border-primary/30">Live</span>
        </div>
        <p className="text-xs text-muted-foreground">Personalized actions based on your portfolio, goals and peer cohort.</p>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
          {tips.map((t) => (
            <div key={t.title} className="p-4 rounded-xl border border-border bg-card/60 hover:border-primary/40 transition">
              <div className="size-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center border border-primary/20">
                <t.icon className="size-4" />
              </div>
              <div className="mt-2 font-semibold text-sm">{t.title}</div>
              <div className="text-xs text-muted-foreground mt-1">{t.body}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export { fmtINR, Wallet };
