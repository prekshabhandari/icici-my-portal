import { TrendingDown, TrendingUp } from "lucide-react";
import { INDEX_SYMBOLS, useQuotes } from "@/hooks/useMarket";

const LABELS: Record<string, string> = {
  "^NSEI": "Nifty 50",
  "^BSESN": "Sensex",
  "^NSEBANK": "Bank Nifty",
  "INR=X": "USD/INR",
  "GC=F": "Gold",
  "SI=F": "Silver",
};

export function MarketTicker({ compact = false }: { compact?: boolean }) {
  const { data, isLoading } = useQuotes(INDEX_SYMBOLS, 30000);

  if (isLoading) {
    return (
      <div className="surface p-3 text-xs text-muted-foreground flex items-center gap-2">
        <span className="size-2 rounded-full bg-primary animate-pulse" /> Fetching live market data…
      </div>
    );
  }

  return (
    <div className={`surface ${compact ? "p-2" : "p-3"} overflow-x-auto`}>
      <div className="flex gap-4 sm:gap-6 min-w-max">
        {(data ?? []).map((q) => {
          const up = q.changePct >= 0;
          return (
            <div key={q.symbol} className="flex items-center gap-2 shrink-0">
              <span className="text-[11px] uppercase tracking-widest text-muted-foreground font-semibold">{LABELS[q.symbol] ?? q.symbol}</span>
              <span className="font-display font-bold text-sm">{q.price.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</span>
              <span className={`flex items-center gap-0.5 text-[11px] font-semibold ${up ? "text-success" : "text-destructive"}`}>
                {up ? <TrendingUp className="size-3" /> : <TrendingDown className="size-3" />}
                {up ? "+" : ""}{q.changePct.toFixed(2)}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
