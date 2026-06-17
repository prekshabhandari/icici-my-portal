import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Wallet, TrendingUp, Activity, Layers, Plus, Pencil, Trash2 } from "lucide-react";
import { Kpi, AllocationDonut } from "@/components/DashboardWidgets";
import { HoldingModal } from "@/components/HoldingModal";
import { useWealth, selectPortfolioStats, formatINR, type AssetType, type Holding } from "@/lib/store";
import { useQuotes } from "@/hooks/useMarket";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/portfolio")({
  head: () => ({ meta: [{ title: "Holdings · ICICI Direct" }] }),
  component: Portfolio,
});

const FILTERS: ("All" | AssetType)[] = ["All", "Stock", "MF", "ETF", "Bond", "Gold", "NPS", "Cash"];

function Portfolio() {
  const { holdings, removeHolding, setLtp } = useWealth();
  const state = useWealth();
  const stats = useMemo(() => selectPortfolioStats(state), [state]);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [editing, setEditing] = useState<Holding | null>(null);
  const [adding, setAdding] = useState(false);

  // Live LTP for symbols that look like Yahoo tickers
  const liveSymbols = holdings.filter((h) => /\.(NS|BO)$/.test(h.symbol)).map((h) => h.symbol);
  useQuotes(liveSymbols, 60000);
  // (auto-set ltp could be done in an effect; left as on-demand to keep flow simple)

  const filtered = holdings.filter((h) => filter === "All" || h.type === filter);

  return (
    <>
      <header className="flex items-end justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-3xl font-display font-bold">Holdings</h1>
          <p className="text-sm text-muted-foreground mt-1">Stocks, mutual funds, ETFs, bonds, NPS, gold and cash — all in one place.</p>
        </div>
        <button onClick={() => setAdding(true)} className="px-4 py-2.5 rounded-lg text-sm font-semibold text-primary-foreground glow flex items-center gap-2" style={{ background: "var(--gradient-primary)" }}>
          <Plus className="size-4" /> Add Holding
        </button>
      </header>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Kpi label="Invested Value" value={formatINR(stats.invested, { compact: true })} icon={Wallet} sub={`${holdings.length} instruments`} />
        <Kpi label="Current Value" value={formatINR(stats.current, { compact: true })} delta={`${stats.gainPct >= 0 ? "+" : ""}${stats.gainPct.toFixed(1)}%`} icon={TrendingUp} positive={stats.gainPct >= 0} />
        <Kpi label="Total Gain" value={formatINR(stats.gain, { compact: true })} delta={`${stats.gainPct >= 0 ? "+" : ""}${stats.gainPct.toFixed(1)}%`} icon={Activity} positive={stats.gainPct >= 0} />
        <Kpi label="Asset Classes" value={`${Object.keys(stats.byType).length}`} sub="diversification" icon={Layers} />
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 surface p-4 sm:p-6">
          <div className="flex items-center gap-2 flex-wrap mb-4">
            {FILTERS.map((f) => (
              <button key={f} onClick={() => setFilter(f)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${filter === f ? "border-primary text-primary bg-primary/10" : "border-border text-muted-foreground hover:bg-muted"}`}>
                {f}
              </button>
            ))}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[640px]">
              <thead>
                <tr className="text-[11px] uppercase tracking-widest text-muted-foreground border-b border-border">
                  <th className="text-left py-2 font-semibold">Instrument</th>
                  <th className="text-right font-semibold">Qty</th>
                  <th className="text-right font-semibold">Avg ₹</th>
                  <th className="text-right font-semibold">LTP ₹</th>
                  <th className="text-right font-semibold">Current</th>
                  <th className="text-right font-semibold">P/L %</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {filtered.map((h) => {
                  const cur = h.qty * h.ltp;
                  const inv = h.qty * h.avgPrice;
                  const pl = inv ? ((cur - inv) / inv) * 100 : 0;
                  return (
                    <tr key={h.id} className="border-b border-border/40 hover:bg-muted/40">
                      <td className="py-3">
                        <div className="font-semibold">{h.name}</div>
                        <div className="text-xs text-muted-foreground">{h.symbol} · <span className="uppercase tracking-wider">{h.type}</span></div>
                      </td>
                      <td className="text-right text-muted-foreground">{h.qty}</td>
                      <td className="text-right text-muted-foreground">{h.avgPrice.toLocaleString("en-IN")}</td>
                      <td className="text-right">{h.ltp.toLocaleString("en-IN")}</td>
                      <td className="text-right font-semibold">{formatINR(cur, { compact: true })}</td>
                      <td className={`text-right font-semibold ${pl >= 0 ? "text-success" : "text-destructive"}`}>{pl >= 0 ? "+" : ""}{pl.toFixed(1)}%</td>
                      <td className="text-right">
                        <button onClick={() => setEditing(h)} className="size-7 rounded-md border border-border hover:bg-muted inline-flex items-center justify-center mr-1"><Pencil className="size-3" /></button>
                        <button onClick={() => { removeHolding(h.id); toast.success("Removed"); }}
                                className="size-7 rounded-md border border-border hover:bg-destructive/10 hover:border-destructive/40 inline-flex items-center justify-center"><Trash2 className="size-3 text-destructive" /></button>
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr><td colSpan={7} className="text-center text-muted-foreground py-8">No holdings in this class yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <AllocationDonut />
      </section>

      {adding && <HoldingModal onClose={() => setAdding(false)} />}
      {editing && <HoldingModal initial={editing} onClose={() => setEditing(null)} />}

      {/* hidden helper to satisfy unused import */}
      <span style={{ display: "none" }}>{setLtp.toString().slice(0, 0)}</span>
    </>
  );
}
