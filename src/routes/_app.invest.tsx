import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { Zap, TrendingUp, Star, Check, IndianRupee, Search } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/invest")({
  head: () => ({ meta: [{ title: "One-Touch Invest · ICICI Direct" }] }),
  component: Invest,
});

type Instrument = {
  id: string;
  symbol: string;
  name: string;
  type: "Stock" | "Mutual Fund" | "ETF" | "Bond" | "Gold";
  price: number;
  change: number; // %
  rating: number; // 1-5
  tag?: string;
};

const LIST: Instrument[] = [
  { id: "1",  symbol: "RELIANCE",   name: "Reliance Industries Ltd",            type: "Stock",      price: 2945.50, change: +1.24, rating: 5, tag: "Top Pick" },
  { id: "2",  symbol: "HDFCBANK",   name: "HDFC Bank Ltd",                       type: "Stock",      price: 1672.30, change: -0.42, rating: 5 },
  { id: "3",  symbol: "TCS",        name: "Tata Consultancy Services",           type: "Stock",      price: 3915.10, change: +0.86, rating: 4 },
  { id: "4",  symbol: "INFY",       name: "Infosys Ltd",                         type: "Stock",      price: 1842.75, change: +2.11, rating: 4, tag: "Trending" },
  { id: "5",  symbol: "ICICIPRUBLU","name": "ICICI Pru Bluechip Fund · Direct",  type: "Mutual Fund", price: 92.40,  change: +0.32, rating: 5, tag: "ICICI" },
  { id: "6",  symbol: "PARAGFLEXI", name: "Parag Parikh Flexi Cap Fund",         type: "Mutual Fund", price: 78.12,  change: +0.55, rating: 5 },
  { id: "7",  symbol: "NIFTYBEES",  name: "Nippon India Nifty 50 ETF",           type: "ETF",        price: 268.40,  change: +0.74, rating: 4 },
  { id: "8",  symbol: "GOLDBEES",   name: "Nippon India Gold ETF",               type: "ETF",        price: 71.20,   change: +1.05, rating: 4 },
  { id: "9",  symbol: "SGB2032",    name: "Sovereign Gold Bond 2032",            type: "Gold",       price: 7820.00, change: +0.92, rating: 5 },
  { id: "10", symbol: "RECBOND",    name: "REC Tax-Free Bond 2029",              type: "Bond",       price: 1120.00, change: +0.14, rating: 4 },
] as Instrument[];

const TABS = ["All", "Stock", "Mutual Fund", "ETF", "Bond", "Gold"] as const;

function Invest() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("All");
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<Instrument | null>(null);

  const filtered = LIST.filter((i) =>
    (tab === "All" || i.type === tab) &&
    (q === "" || i.symbol.toLowerCase().includes(q.toLowerCase()) || i.name.toLowerCase().includes(q.toLowerCase()))
  );

  return (
    <>
      <header className="flex items-center gap-3">
        <div className="size-12 rounded-2xl flex items-center justify-center text-primary-foreground glow"
             style={{ background: "var(--gradient-primary)" }}>
          <Zap className="size-6" />
        </div>
        <div>
          <h1 className="text-3xl font-display font-bold">One-Touch Invest</h1>
          <p className="text-sm text-muted-foreground">Pick from our curated list. Swipe to pay — no forms, no friction.</p>
        </div>
      </header>

      {/* Filter chips */}
      <section className="surface p-4 flex flex-col md:flex-row gap-3 md:items-center">
        <div className="flex items-center gap-2 flex-1 px-3 py-2 rounded-lg border border-border bg-background">
          <Search className="size-4 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)}
                 placeholder="Search Reliance, ICICI Pru, NIFTYBEES…"
                 className="bg-transparent outline-none text-sm w-full" />
        </div>
        <div className="flex gap-2 flex-wrap">
          {TABS.map((t) => (
            <button key={t} onClick={() => setTab(t)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                      tab === t ? "border-primary text-primary bg-primary/10" : "border-border text-muted-foreground hover:bg-muted"
                    }`}>
              {t}
            </button>
          ))}
        </div>
      </section>

      {/* Instrument list */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filtered.map((i) => (
          <button key={i.id} onClick={() => setSelected(i)}
                  className="text-left surface p-4 hover:border-primary/50 transition flex items-center gap-4">
            <div className="size-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
              {i.symbol.slice(0, 4)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <div className="font-semibold truncate">{i.symbol}</div>
                {i.tag && <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/15 text-primary border border-primary/30">{i.tag}</span>}
              </div>
              <div className="text-xs text-muted-foreground truncate">{i.name}</div>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{i.type}</span>
                <span className="flex items-center text-amber-400 text-[10px]">
                  {Array.from({ length: i.rating }).map((_, k) => <Star key={k} className="size-3 fill-current" />)}
                </span>
              </div>
            </div>
            <div className="text-right">
              <div className="font-display font-bold">₹{i.price.toLocaleString("en-IN")}</div>
              <div className={`text-xs flex items-center justify-end gap-1 ${i.change >= 0 ? "text-success" : "text-destructive"}`}>
                <TrendingUp className="size-3" />{i.change >= 0 ? "+" : ""}{i.change}%
              </div>
            </div>
          </button>
        ))}
      </section>

      {selected && <SwipeToPay instrument={selected} onClose={() => setSelected(null)} />}
    </>
  );
}

function SwipeToPay({ instrument, onClose }: { instrument: Instrument; onClose: () => void }) {
  const [qty, setQty] = useState(1);
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const amount = qty * instrument.price;

  const onPointerDown = () => { if (!done) dragging.current = true; };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragging.current || !trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const x = Math.min(Math.max(e.clientX - rect.left - 28, 0), rect.width - 56);
    const pct = (x / (rect.width - 56)) * 100;
    setProgress(pct);
    if (pct > 92) {
      dragging.current = false;
      setProgress(100);
      setDone(true);
      toast.success(`Investment placed in ${instrument.symbol}`, {
        description: `${qty} unit${qty > 1 ? "s" : ""} · ₹${amount.toLocaleString("en-IN")} debited`,
      });
      setTimeout(onClose, 1400);
    }
  };
  const onPointerUp = () => {
    if (!dragging.current) return;
    dragging.current = false;
    if (!done) setProgress(0);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-background/70 backdrop-blur-sm p-4"
         onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()}
           className="w-full max-w-md surface p-6 space-y-5 border-primary/30">
        <div className="flex items-center gap-3">
          <div className="size-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold">
            {instrument.symbol.slice(0, 4)}
          </div>
          <div className="flex-1">
            <div className="font-display font-bold">{instrument.symbol}</div>
            <div className="text-xs text-muted-foreground">{instrument.name}</div>
          </div>
          <div className="text-right">
            <div className="font-bold">₹{instrument.price.toLocaleString("en-IN")}</div>
            <div className="text-[10px] text-muted-foreground">LTP</div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 p-3 rounded-xl border border-border bg-muted/30">
          <span className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">Quantity</span>
          <div className="flex items-center gap-3">
            <button disabled={done} onClick={() => setQty(Math.max(1, qty - 1))}
                    className="size-8 rounded-lg border border-border font-bold hover:bg-muted disabled:opacity-50">−</button>
            <span className="w-10 text-center font-display font-bold text-lg">{qty}</span>
            <button disabled={done} onClick={() => setQty(qty + 1)}
                    className="size-8 rounded-lg border border-border font-bold hover:bg-muted disabled:opacity-50">+</button>
          </div>
        </div>

        <div className="p-4 rounded-xl border border-primary/30 bg-primary/5 flex items-center justify-between">
          <span className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">Total</span>
          <span className="font-display font-bold text-2xl gradient-text flex items-center">
            <IndianRupee className="size-5" />{amount.toLocaleString("en-IN")}
          </span>
        </div>

        <div className="text-[11px] text-muted-foreground flex justify-between">
          <span>From: ICICI Bank ••5421</span>
          <span>UPI · Instant</span>
        </div>

        {/* Swipe track */}
        <div ref={trackRef}
             onPointerMove={onPointerMove}
             onPointerUp={onPointerUp}
             onPointerLeave={onPointerUp}
             className="relative h-14 rounded-full border border-primary/40 bg-muted/40 overflow-hidden select-none">
          <div className="absolute inset-y-0 left-0 transition-[width]"
               style={{ width: `${Math.max(progress, 14)}%`, background: "var(--gradient-primary)", opacity: 0.4 }} />
          <div className="absolute inset-0 flex items-center justify-center text-sm font-semibold tracking-wide pointer-events-none">
            {done ? <span className="text-success flex items-center gap-2"><Check className="size-4" /> Payment Successful</span>
                  : <span className="text-muted-foreground">Swipe to pay ₹{amount.toLocaleString("en-IN")}</span>}
          </div>
          <div onPointerDown={onPointerDown}
               style={{ transform: `translateX(${progress === 0 ? 4 : `calc(${progress}% - ${progress === 100 ? 56 : 28}px)`})` }}
               className="absolute top-1 size-12 rounded-full text-primary-foreground flex items-center justify-center cursor-grab active:cursor-grabbing touch-none glow"
            >
            <div className="size-full rounded-full flex items-center justify-center"
                 style={{ background: "var(--gradient-primary)" }}>
              {done ? <Check className="size-5" /> : <Zap className="size-5" />}
            </div>
          </div>
        </div>

        <button onClick={onClose} className="w-full text-xs text-muted-foreground hover:text-foreground">Cancel</button>
      </div>
    </div>
  );
}
