import { Link } from "@tanstack/react-router";
import { AlertTriangle, Target, PiggyBank, TrendingUp, Layers, Bell } from "lucide-react";
import { useWealth, selectPortfolioStats, formatINR } from "@/lib/store";
import { useMemo } from "react";

export function AlertsWidget() {
  const state = useWealth();
  const stats = useMemo(() => selectPortfolioStats(state), [state]);

  const alerts = useMemo(() => {
    const out: { id: string; icon: any; sev: "warn" | "info" | "ok"; title: string; body: string; href: string }[] = [];

    // SIP reminder (5th of month)
    const today = new Date();
    if (today.getDate() <= 6) {
      out.push({ id: "sip", icon: PiggyBank, sev: "info", title: "SIP due in 2 days", body: "₹35,000 monthly SIP auto-debits on the 5th. Ensure ICICI ••5421 has funds.", href: "/portfolio" });
    }

    // Goal lag
    const lagging = state.goals.find((g) => !g.archived && (g.current / g.target) * 100 < ((new Date().getFullYear() - 2024) / (g.byYear - 2024)) * 100);
    if (lagging) {
      out.push({ id: "goal-" + lagging.id, icon: Target, sev: "warn", title: `${lagging.name} behind schedule`, body: `Currently ${Math.round((lagging.current / lagging.target) * 100)}% funded. Increase SIP by ₹3,000 to catch up.`, href: "/goals" });
    }

    // Concentration risk
    const top = [...state.holdings].sort((a, b) => b.qty * b.ltp - a.qty * a.ltp)[0];
    if (top && stats.current && (top.qty * top.ltp) / stats.current > 0.18) {
      const pct = Math.round(((top.qty * top.ltp) / stats.current) * 100);
      out.push({ id: "conc", icon: Layers, sev: "warn", title: "Concentration risk", body: `${top.name} is ${pct}% of your portfolio. Consider trimming below 18%.`, href: "/risk" });
    }

    // Target hit (mock: any holding up 20%+)
    const winner = state.holdings.find((h) => h.avgPrice && (h.ltp - h.avgPrice) / h.avgPrice > 0.2 && h.type !== "Cash");
    if (winner) {
      out.push({ id: "tgt-" + winner.id, icon: TrendingUp, sev: "ok", title: `${winner.name} crossed +20%`, body: `Up ${Math.round(((winner.ltp - winner.avgPrice) / winner.avgPrice) * 100)}% from your buy. Book partial profit?`, href: "/portfolio" });
    }

    // Opportunity
    out.push({ id: "opp", icon: TrendingUp, sev: "info", title: "Banking sector dip", body: "Nifty Bank down 1.2% today — good entry into HDFC/ICICI on the watchlist.", href: "/invest" });

    return out.slice(0, 5);
  }, [state.goals, state.holdings, stats]);

  return (
    <div className="surface p-5 sm:p-6">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-display font-bold flex items-center gap-2"><Bell className="size-4 text-primary" /> Active Alerts</h3>
        <span className="text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-md bg-primary/15 text-primary border border-primary/30">{alerts.length} live</span>
      </div>
      <div className="space-y-2">
        {alerts.map((a) => {
          const Icon = a.icon;
          const tone = a.sev === "warn" ? "border-amber-500/40 bg-amber-500/5"
                    : a.sev === "ok" ? "border-success/40 bg-success/5"
                    : "border-primary/40 bg-primary/5";
          return (
            <Link key={a.id} to={a.href} className={`flex items-start gap-3 p-3 rounded-xl border ${tone} hover:scale-[1.005] transition group`}>
              <div className="size-9 rounded-lg bg-card border border-border flex items-center justify-center shrink-0">
                <Icon className="size-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold">{a.title}</div>
                <div className="text-xs text-muted-foreground">{a.body}</div>
              </div>
              <span className="text-xs text-primary opacity-0 group-hover:opacity-100 transition">→</span>
            </Link>
          );
        })}
      </div>
      <div className="mt-3 text-xs text-muted-foreground">
        Portfolio total {formatINR(stats.current, { compact: true })} · Gain {formatINR(stats.gain, { compact: true })} ({stats.gainPct.toFixed(1)}%)
      </div>
    </div>
  );
}
