import { createFileRoute } from "@tanstack/react-router";
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, Cell } from "recharts";

export const Route = createFileRoute("/_app/peers")({
  head: () => ({ meta: [{ title: "Peer Benchmarking · ICICI Direct" }] }),
  component: Peers,
});

const compare = [
  { metric: "SIP Amount (₹/mo)", you: 35000, peer: 28500 },
  { metric: "Equity Allocation %", you: 52, peer: 67 },
  { metric: "Portfolio Returns %", you: 16.8, peer: 14.2 },
  { metric: "Wealth Score", you: 82, peer: 71 },
  { metric: "Goal Achievement %", you: 64, peer: 48 },
];

function Peers() {
  return (
    <>
      <header>
        <h1 className="text-3xl font-display font-bold">Peer Benchmarking</h1>
        <p className="text-sm text-muted-foreground mt-1">Compared against investors with similar age, income, city and risk profile.</p>
      </header>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {[
          ["Age", "25–30"], ["Income", "₹18–24L"], ["City", "Mumbai"],
          ["Risk", "Moderate"], ["Cohort Size", "12,480"],
        ].map(([k, v]) => (
          <div key={k} className="surface p-4">
            <div className="text-[11px] uppercase tracking-widest text-muted-foreground">{k}</div>
            <div className="text-base font-semibold mt-1">{v}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {compare.map((c) => {
          const max = Math.max(c.you, c.peer) * 1.1;
          const data = [{ name: c.metric, you: c.you, peer: c.peer }];
          const better = c.you >= c.peer;
          return (
            <div key={c.metric} className="surface p-5">
              <div className="text-[11px] uppercase tracking-widest text-muted-foreground font-semibold">{c.metric}</div>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-2xl font-display font-bold gradient-text">{c.you.toLocaleString()}</span>
                <span className={`text-xs font-semibold ${better ? "text-success" : "text-destructive"}`}>
                  {better ? "▲" : "▼"} vs {c.peer.toLocaleString()}
                </span>
              </div>
              <ResponsiveContainer width="100%" height={70}>
                <BarChart data={data} layout="vertical" margin={{ left: 0, right: 0, top: 8, bottom: 0 }}>
                  <XAxis type="number" domain={[0, max]} hide />
                  <YAxis dataKey="name" type="category" hide />
                  <Tooltip contentStyle={{ background: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: 12 }} />
                  <Bar dataKey="peer" fill="var(--color-muted)" radius={[6,6,6,6]} barSize={10} />
                  <Bar dataKey="you" fill="var(--color-primary)" radius={[6,6,6,6]} barSize={10} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          );
        })}
      </div>

      <div className="surface p-6">
        <h3 className="text-lg font-display font-bold">Peer Insights</h3>
        <ul className="mt-3 space-y-2 text-sm">
          {[
            "Investors aged 25–30 in Mumbai with a Moderate Risk Profile allocate 15% more to equity funds than you.",
            "Top 10% of your cohort hold 4+ asset classes — you currently hold 6. Strong diversification.",
            "Median SIP in your cohort is ₹28,500/mo — you're investing 23% more than peers.",
            "Cohort's average wealth score is 71. Yours is 82, placing you in the top 18%.",
          ].map((t) => (
            <li key={t} className="flex gap-3 p-3 rounded-lg border border-border bg-card/60">
              <div className="size-1.5 rounded-full bg-primary mt-2 shrink-0" />
              <span className="text-muted-foreground">{t}</span>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
