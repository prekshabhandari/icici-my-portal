import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator,
} from "@/components/ui/command";
import {
  LayoutDashboard, PieChart, Target, Users, Sparkles, CloudLightning, Zap, Star, Heart,
  TrendingUp, Eye, ShoppingCart,
} from "lucide-react";
import { useWealth } from "@/lib/store";
import { toast } from "sonner";

const PAGES = [
  { to: "/", label: "Home", icon: LayoutDashboard, hint: "Dashboard" },
  { to: "/portfolio", label: "Holdings", icon: PieChart, hint: "Your investments" },
  { to: "/invest", label: "One-Touch Invest", icon: Zap, hint: "Buy in seconds" },
  { to: "/watchlist", label: "Watchlist", icon: Star, hint: "Track symbols" },
  { to: "/goals", label: "Goals", icon: Target, hint: "Plan & track" },
  { to: "/peers", label: "Peer Benchmark", icon: Users, hint: "Compare" },
  { to: "/coach", label: "AI Wealth Coach", icon: Sparkles, hint: "Ask AI" },
  { to: "/risk", label: "Wealth Checkup", icon: Heart, hint: "Health score" },
  { to: "/simulator", label: "Market Forecast", icon: CloudLightning, hint: "Scenarios" },
] as const;

const UNIVERSE: { symbol: string; name: string; sector: string }[] = [
  { symbol: "RELIANCE.NS", name: "Reliance Industries", sector: "Energy" },
  { symbol: "HDFCBANK.NS", name: "HDFC Bank", sector: "Banking" },
  { symbol: "ICICIBANK.NS", name: "ICICI Bank", sector: "Banking" },
  { symbol: "TCS.NS", name: "Tata Consultancy", sector: "IT" },
  { symbol: "INFY.NS", name: "Infosys", sector: "IT" },
  { symbol: "SBIN.NS", name: "State Bank of India", sector: "Banking" },
  { symbol: "BHARTIARTL.NS", name: "Bharti Airtel", sector: "Telecom" },
  { symbol: "ITC.NS", name: "ITC", sector: "FMCG" },
  { symbol: "LT.NS", name: "Larsen & Toubro", sector: "Infra" },
  { symbol: "AXISBANK.NS", name: "Axis Bank", sector: "Banking" },
  { symbol: "MARUTI.NS", name: "Maruti Suzuki", sector: "Auto" },
  { symbol: "TATAMOTORS.NS", name: "Tata Motors", sector: "Auto" },
  { symbol: "WIPRO.NS", name: "Wipro", sector: "IT" },
  { symbol: "ADANIENT.NS", name: "Adani Enterprises", sector: "Conglomerate" },
];

export function CommandPalette({ open, onOpenChange }: { open: boolean; onOpenChange: (b: boolean) => void }) {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const goals = useWealth((s) => s.goals);
  const holdings = useWealth((s) => s.holdings);
  const addToWatchlist = useWealth((s) => s.addToWatchlist);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  const close = () => { onOpenChange(false); setQ(""); };

  const symbolMatches = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return UNIVERSE.slice(0, 6);
    return UNIVERSE.filter((u) =>
      u.symbol.toLowerCase().includes(s) || u.name.toLowerCase().includes(s) || u.sector.toLowerCase().includes(s)
    ).slice(0, 8);
  }, [q]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center p-4 pt-[12vh]">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={close} />
      <div className="relative w-full max-w-2xl rounded-2xl border border-border bg-card shadow-2xl overflow-hidden">
        <Command shouldFilter={false}>
          <CommandInput value={q} onValueChange={setQ} placeholder="Search stocks, MFs, goals, pages…" autoFocus />
          <CommandList className="max-h-[60vh]">
            <CommandEmpty>No results.</CommandEmpty>

            <CommandGroup heading="Stocks & MFs">
              {symbolMatches.map((u) => (
                <CommandItem key={u.symbol} value={`sym-${u.symbol}`} className="flex items-center gap-3">
                  <TrendingUp className="size-4 text-primary shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold truncate">{u.name}</div>
                    <div className="text-xs text-muted-foreground truncate">{u.symbol} · {u.sector}</div>
                  </div>
                  <button onClick={(e) => { e.stopPropagation(); addToWatchlist({ symbol: u.symbol, name: u.name }); toast.success(`${u.name} added to watchlist`); }}
                          className="text-xs px-2 py-1 rounded border border-border hover:bg-muted flex items-center gap-1">
                    <Eye className="size-3" /> Watch
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); close(); navigate({ to: "/invest" }); }}
                          className="text-xs px-2 py-1 rounded text-primary-foreground flex items-center gap-1" style={{ background: "var(--gradient-primary)" }}>
                    <ShoppingCart className="size-3" /> Invest
                  </button>
                </CommandItem>
              ))}
            </CommandGroup>

            <CommandSeparator />

            <CommandGroup heading="Pages">
              {PAGES.map((p) => {
                const Icon = p.icon;
                return (
                  <CommandItem key={p.to} value={`page-${p.label}`} onSelect={() => { close(); navigate({ to: p.to }); }}>
                    <Icon className="size-4 mr-2 text-muted-foreground" />
                    <span className="font-medium">{p.label}</span>
                    <span className="ml-auto text-xs text-muted-foreground">{p.hint}</span>
                  </CommandItem>
                );
              })}
            </CommandGroup>

            {goals.length > 0 && (
              <>
                <CommandSeparator />
                <CommandGroup heading="Your Goals">
                  {goals.map((g) => (
                    <CommandItem key={g.id} value={`goal-${g.name}`} onSelect={() => { close(); navigate({ to: "/goals" }); }}>
                      <Target className="size-4 mr-2 text-primary" />
                      <span className="font-medium">{g.name}</span>
                      <span className="ml-auto text-xs text-muted-foreground">{Math.round((g.current/g.target)*100)}% · {g.byYear}</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </>
            )}

            {holdings.length > 0 && (
              <>
                <CommandSeparator />
                <CommandGroup heading="Your Holdings">
                  {holdings.slice(0, 6).map((h) => (
                    <CommandItem key={h.id} value={`hold-${h.name}`} onSelect={() => { close(); navigate({ to: "/portfolio" }); }}>
                      <PieChart className="size-4 mr-2 text-muted-foreground" />
                      <span className="font-medium truncate">{h.name}</span>
                      <span className="ml-auto text-xs text-muted-foreground">{h.type} · ₹{(h.qty*h.ltp).toLocaleString("en-IN", {maximumFractionDigits: 0})}</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </>
            )}
          </CommandList>
        </Command>
        <div className="px-3 py-2 border-t border-border bg-muted/30 text-[10px] text-muted-foreground flex items-center justify-between">
          <span>↑↓ navigate · ↵ open · esc close</span>
          <kbd className="px-1.5 py-0.5 rounded bg-card border border-border">⌘K</kbd>
        </div>
      </div>
    </div>
  );
}
