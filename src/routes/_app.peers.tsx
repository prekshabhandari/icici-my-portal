import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";
import { useState } from "react";
import { ArrowRight, Eye, Star, Zap, Sparkles } from "lucide-react";
import { useWealth } from "@/lib/store";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/peers")({
  head: () => ({ meta: [{ title: "Peer Benchmarking · ICICI Direct" }] }),
  component: Peers,
});

type Cohort = "Conservative" | "Balanced" | "Aggressive";

const COHORTS: Record<Cohort, { equity: number; debt: number; gold: number; ret: number; sip: number; wealth: number; goal: number }> = {
  Conservative: { equity: 35, debt: 55, gold: 10, ret: 9.2, sip: 22000, wealth: 65, goal: 52 },
  Balanced:     { equity: 55, debt: 35, gold: 10, ret: 12.8, sip: 28500, wealth: 71, goal: 58 },
  Aggressive:   { equity: 78, debt: 15, gold: 7,  ret: 16.4, sip: 38000, wealth: 76, goal: 61 },
};

type Rec = {
  id: string;
  title: string;
  body: string;
  action: "watchlist" | "invest" | "view";
  detail: string;
  invest?: { symbol: string; name: string };
};

const RECS: Rec[] = [
  {
    id: "r1",
    title: "Under-allocated to international equity",
    body: "Aggressive peers hold 12% in NASDAQ/S&P 500 funds — you hold 0%.",
    detail: "Adding international diversification reduces home-country risk and adds USD exposure (natural hedge against INR depreciation). 10% allocation historically lifted risk-adjusted returns by 1.4%.",
    action: "invest",
    invest: { symbol: "ICICIPRUSP500", name: "ICICI Pru S&P 500 Index Fund" },
  },
  {
    id: "r2",
    title: "Peers hold 15% more in flexi-cap MFs",
    body: "Top quartile in your cohort uses flexi-cap funds for tactical equity tilts.",
    detail: "Flexi-cap funds let the manager rotate between large/mid/small caps as cycles shift. Strong consistency over 5Y rolling returns.",
    action: "watchlist",
    invest: { symbol: "PARAGFLEXI", name: "Parag Parikh Flexi Cap Fund" },
  },
  {
    id: "r3",
    title: "Add quality mid-cap exposure",
    body: "Mid-caps have outperformed Nifty 50 by 4.2% YTD; peers in your cohort hold 8% on average.",
    detail: "Quality mid-cap exposure (₹5-25K Cr market cap) captures next-gen leaders. Risk: drawdowns can be 30%+ in corrections.",
    action: "invest",
    invest: { symbol: "MIDCPIETF", name: "Nifty Midcap 150 ETF" },
  },
  {
    id: "r4",
    title: "SIP step-up suggested",
    body: "Median SIP in Aggressive cohort is ₹38,000 — you contribute ₹35,000.",
    detail: "A ₹3,000/mo step-up compounded over 20 years adds ~₹38 L to your retirement corpus.",
    action: "view",
  },
];

function Peers() {
  const navigate = useNavigate();
  const addToWatchlist = useWealth((s) => s.addToWatchlist);
  const [cohort, setCohort] = useState<Cohort>("Balanced");
  const [expanded, setExpanded] = useState<string | null>(null);

  const me = { equity: 52, debt: 30, gold: 18, ret: 16.8, sip: 35000, wealth: 82, goal: 64 };
  const peer = COHORTS[cohort];

  const compare = [
    { metric: "Equity %", you: me.equity, peer: peer.equity },
    { metric: "Debt %", you: me.debt, peer: peer.debt },
    { metric: "Gold %", you: me.gold, peer: peer.gold },
    { metric: "Returns %", you: me.ret, peer: peer.ret },
    { metric: "Wealth Score", you: me.wealth, peer: peer.wealth },
  ];

  return (
    <>
      <header>
        <h1 className="text-3xl font-display font-bold">Peer Benchmarking</h1>
        <p className="text-sm text-muted-foreground mt-1">Compare your portfolio against investor cohorts and act on AI-identified gaps.</p>
      </header>

      <div className="flex gap-2 flex-wrap">
        {(Object.keys(COHORTS) as Cohort[]).map((c) => (
          <button key={c} onClick={() => setCohort(c)}
                  className={`px-4 py-2 rounded-full text-sm font-semibold border ${cohort === c ? "border-primary text-primary bg-primary/10" : "border-border text-muted-foreground hover:bg-muted"}`}>
            {c} investors
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {compare.map((c) => {
          const better = c.you >= c.peer;
          return (
            <div key={c.metric} className="surface p-5">
              <div className="text-[11px] uppercase tracking-widest text-muted-foreground font-semibold">{c.metric}</div>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-2xl font-display font-bold gradient-text">{c.you}</span>
                <span className={`text-xs font-semibold ${better ? "text-success" : "text-destructive"}`}>{better ? "▲" : "▼"} vs {c.peer}</span>
              </div>
              <ResponsiveContainer width="100%" height={60}>
                <BarChart data={[{ name: c.metric, you: c.you, peer: c.peer }]} layout="vertical" margin={{ top: 6, left: 0, right: 0, bottom: 0 }}>
                  <XAxis type="number" domain={[0, Math.max(c.you, c.peer) * 1.15]} hide />
                  <YAxis dataKey="name" type="category" hide />
                  <Tooltip contentStyle={{ background: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: 12 }} />
                  <Bar dataKey="peer" fill="var(--color-muted)" radius={[6,6,6,6]} barSize={9} />
                  <Bar dataKey="you" fill="var(--color-primary)" radius={[6,6,6,6]} barSize={9} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          );
        })}
      </div>

      <div className="surface p-6">
        <div className="flex items-center gap-2">
          <Sparkles className="size-5 text-primary" />
          <h3 className="text-lg font-display font-bold">AI Recommendations</h3>
          <span className="text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-md bg-primary/15 text-primary border border-primary/30">{RECS.length} insights</span>
        </div>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
          {RECS.map((r) => {
            const isOpen = expanded === r.id;
            return (
              <div key={r.id} className="p-4 rounded-xl border border-border bg-card/60 space-y-3">
                <button onClick={() => setExpanded(isOpen ? null : r.id)} className="text-left w-full">
                  <div className="font-semibold text-sm">{r.title}</div>
                  <div className="text-xs text-muted-foreground mt-1">{r.body}</div>
                </button>
                {isOpen && <div className="text-xs text-muted-foreground p-3 rounded-lg border border-border bg-background/40">{r.detail}</div>}
                <div className="flex gap-2 flex-wrap">
                  <button onClick={() => setExpanded(isOpen ? null : r.id)} className="text-xs px-3 py-1.5 rounded-lg border border-border hover:bg-muted flex items-center gap-1">
                    <Eye className="size-3" /> {isOpen ? "Hide" : "View Details"}
                  </button>
                  {r.invest && (
                    <button onClick={() => { addToWatchlist(r.invest!); toast.success(`${r.invest!.symbol} added to watchlist`); }}
                            className="text-xs px-3 py-1.5 rounded-lg border border-border hover:bg-muted flex items-center gap-1">
                      <Star className="size-3" /> Watchlist
                    </button>
                  )}
                  {r.action === "invest" && r.invest && (
                    <button onClick={() => navigate({ to: "/invest" })} className="text-xs px-3 py-1.5 rounded-lg text-primary-foreground flex items-center gap-1 font-semibold" style={{ background: "var(--gradient-primary)" }}>
                      <Zap className="size-3" /> Invest <ArrowRight className="size-3" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
