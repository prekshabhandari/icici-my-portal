import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Trash2, Star, TrendingUp, TrendingDown } from "lucide-react";
import { useWealth } from "@/lib/store";
import { useQuotes } from "@/hooks/useMarket";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/watchlist")({
  head: () => ({ meta: [{ title: "Watchlist · ICICI Direct" }] }),
  component: Watchlist,
});

function Watchlist() {
  const { watchlists, activeWatchlist, setActiveWatchlist, addToWatchlist, removeFromWatchlist, createWatchlist } = useWealth();
  const list = watchlists[activeWatchlist];
  const symbols = list.items.map((i) => i.symbol);
  const { data: quotes } = useQuotes(symbols, 30000);
  const qmap = new Map((quotes ?? []).map((q) => [q.symbol, q]));

  const [newSym, setNewSym] = useState("");
  const [newName, setNewName] = useState("");
  const [newListName, setNewListName] = useState("");

  return (
    <>
      <header className="flex items-end justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-3xl font-display font-bold flex items-center gap-2"><Star className="size-7 text-primary" /> Watchlists</h1>
          <p className="text-sm text-muted-foreground mt-1">Track price, volume and 52-week highs/lows in real time.</p>
        </div>
        <div className="flex gap-2 items-center">
          <input value={newListName} onChange={(e) => setNewListName(e.target.value)} placeholder="New watchlist name"
                 className="bg-muted/40 border border-border rounded-lg px-3 py-1.5 text-sm outline-none focus:border-primary/50" />
          <button onClick={() => { if (newListName) { createWatchlist(newListName); setNewListName(""); toast.success("Watchlist created"); } }}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-border hover:bg-muted">+ List</button>
        </div>
      </header>

      <div className="flex gap-2 flex-wrap">
        {watchlists.map((wl, i) => (
          <button key={i} onClick={() => setActiveWatchlist(i)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${i === activeWatchlist ? "border-primary text-primary bg-primary/10" : "border-border text-muted-foreground hover:bg-muted"}`}>
            {wl.name} <span className="opacity-60">· {wl.items.length}</span>
          </button>
        ))}
      </div>

      <section className="surface p-4 flex flex-col sm:flex-row gap-2">
        <input value={newSym} onChange={(e) => setNewSym(e.target.value.toUpperCase())} placeholder="Symbol (e.g. TCS.NS)"
               className="flex-1 bg-muted/40 border border-border rounded-lg px-3 py-2 text-sm outline-none focus:border-primary/50" />
        <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Display name"
               className="flex-1 bg-muted/40 border border-border rounded-lg px-3 py-2 text-sm outline-none focus:border-primary/50" />
        <button onClick={() => {
          if (!newSym) return toast.error("Enter a symbol");
          addToWatchlist({ symbol: newSym, name: newName || newSym });
          setNewSym(""); setNewName(""); toast.success("Added to watchlist");
        }}
                className="px-4 py-2 rounded-lg text-sm font-semibold text-primary-foreground glow flex items-center gap-2"
                style={{ background: "var(--gradient-primary)" }}>
          <Plus className="size-4" /> Add
        </button>
      </section>

      <div className="surface overflow-x-auto">
        <table className="w-full text-sm min-w-[640px]">
          <thead>
            <tr className="text-[11px] uppercase tracking-widest text-muted-foreground border-b border-border">
              <th className="text-left px-4 py-3 font-semibold">Symbol</th>
              <th className="text-right font-semibold">Price</th>
              <th className="text-right font-semibold">Δ %</th>
              <th className="text-right font-semibold">Volume</th>
              <th className="text-right font-semibold pr-4">52W H / L</th>
              <th className="pr-4" />
            </tr>
          </thead>
          <tbody>
            {list.items.length === 0 && (
              <tr><td colSpan={6} className="text-center text-muted-foreground py-10 text-sm">Watchlist empty — add a symbol above.</td></tr>
            )}
            {list.items.map((it) => {
              const q = qmap.get(it.symbol);
              const up = (q?.changePct ?? 0) >= 0;
              return (
                <tr key={it.symbol} className="border-b border-border/40 hover:bg-muted/40">
                  <td className="px-4 py-3">
                    <div className="font-semibold">{it.symbol}</div>
                    <div className="text-xs text-muted-foreground">{q?.name ?? it.name}</div>
                  </td>
                  <td className="text-right font-semibold">{q ? `₹${q.price.toLocaleString("en-IN", { maximumFractionDigits: 2 })}` : "—"}</td>
                  <td className={`text-right font-semibold ${up ? "text-success" : "text-destructive"}`}>
                    <span className="inline-flex items-center gap-1">
                      {up ? <TrendingUp className="size-3" /> : <TrendingDown className="size-3" />}
                      {q ? `${up ? "+" : ""}${q.changePct.toFixed(2)}%` : "—"}
                    </span>
                  </td>
                  <td className="text-right text-muted-foreground">{q?.volume ? q.volume.toLocaleString("en-IN") : "—"}</td>
                  <td className="text-right text-xs text-muted-foreground pr-4">
                    {q?.high52 ? `₹${q.high52.toLocaleString("en-IN", { maximumFractionDigits: 0 })}` : "—"} / {q?.low52 ? `₹${q.low52.toLocaleString("en-IN", { maximumFractionDigits: 0 })}` : "—"}
                  </td>
                  <td className="pr-4">
                    <button onClick={() => { removeFromWatchlist(it.symbol); toast.success("Removed"); }}
                            className="size-8 rounded-lg border border-border hover:bg-destructive/10 hover:border-destructive/40 flex items-center justify-center">
                      <Trash2 className="size-4 text-destructive" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
