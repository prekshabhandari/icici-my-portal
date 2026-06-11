import { useEffect, useRef, useState } from "react";
import { MessageCircle, Send, X, Sparkles } from "lucide-react";

type Msg = { role: "bot" | "user"; text: string };

const SEED: Msg[] = [
  { role: "bot", text: "Hi Preksha 👋 I'm your ICICI Direct assistant. Ask me anything — portfolio, markets, tax, SIPs, or how to invest." },
];

const QUICK = [
  "How is my portfolio doing?",
  "Best SIP under ₹5,000?",
  "Tax-saving options",
  "What is Nifty doing today?",
];

function reply(q: string): string {
  const l = q.toLowerCase();
  if (l.includes("portfolio") || l.includes("doing"))
    return "Your portfolio is at ₹24.86 L, up 14.2% YTD with an XIRR of 16.8%. You're in the top 18% of investors like you.";
  if (l.includes("sip"))
    return "For ₹5,000/month, I'd suggest splitting: ₹3,000 ICICI Pru Bluechip + ₹2,000 Parag Parikh Flexi Cap. Projected 12% CAGR.";
  if (l.includes("tax"))
    return "Consider ELSS funds (₹1.5L u/s 80C) and NPS (extra ₹50K u/s 80CCD(1B)). I can auto-allocate ₹1.5L for you.";
  if (l.includes("nifty") || l.includes("market"))
    return "Nifty 50 is at 24,820 (+0.42% today). Banking & IT are leading; FMCG lagging. Volatility (VIX) at 12.4 — calm market.";
  if (l.includes("invest") || l.includes("buy"))
    return "Open the One-Touch Invest tab — pick from the curated list and swipe to pay. No forms needed.";
  if (l.includes("goal") || l.includes("retire"))
    return "Your retirement goal is 64% funded. Increasing SIP by ₹5,000 would put you 9 months ahead of schedule.";
  return "Good question! Based on your portfolio context, here's what I see: you're well-diversified, slightly overweight on equity. Want a deeper review?";
}

export function ChatBot() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>(SEED);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, typing, open]);

  const send = (text: string) => {
    if (!text.trim()) return;
    setMsgs((m) => [...m, { role: "user", text }]);
    setInput("");
    setTyping(true);
    setTimeout(() => {
      setMsgs((m) => [...m, { role: "bot", text: reply(text) }]);
      setTyping(false);
    }, 700);
  };

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 size-12 sm:size-14 rounded-full text-primary-foreground flex items-center justify-center glow shadow-2xl transition-transform hover:scale-105"
        style={{ background: "var(--gradient-primary)" }}
        aria-label="Open assistant"
      >
        {open ? <X className="size-5 sm:size-6" /> : <MessageCircle className="size-5 sm:size-6" />}
        {!open && <span className="absolute top-0 right-0 size-3 rounded-full bg-success border-2 border-background" />}
      </button>

      {/* Panel */}
      {open && (
        <div className="fixed bottom-20 right-4 left-4 sm:left-auto sm:bottom-24 sm:right-6 z-40 sm:w-[min(92vw,380px)] h-[min(70vh,560px)] surface flex flex-col overflow-hidden border-primary/30 shadow-2xl">
          <div className="p-4 border-b border-border flex items-center gap-3"
               style={{ background: "var(--gradient-hero)" }}>
            <div className="size-9 rounded-xl flex items-center justify-center text-primary-foreground"
                 style={{ background: "var(--gradient-primary)" }}>
              <Sparkles className="size-4" />
            </div>
            <div className="flex-1">
              <div className="font-display font-bold text-sm">iDirect Assistant</div>
              <div className="text-[11px] text-muted-foreground flex items-center gap-1">
                <span className="size-1.5 rounded-full bg-success" /> Online · AI powered
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {msgs.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                  m.role === "user"
                    ? "bg-primary text-primary-foreground rounded-br-sm"
                    : "bg-muted text-foreground border border-border rounded-bl-sm"
                }`}>{m.text}</div>
              </div>
            ))}
            {typing && (
              <div className="flex justify-start">
                <div className="bg-muted border border-border rounded-2xl rounded-bl-sm px-3.5 py-2.5 flex gap-1">
                  <span className="size-1.5 rounded-full bg-muted-foreground animate-bounce" />
                  <span className="size-1.5 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "0.15s" }} />
                  <span className="size-1.5 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "0.3s" }} />
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {msgs.length <= 2 && (
            <div className="px-3 pb-2 flex gap-1.5 flex-wrap">
              {QUICK.map((q) => (
                <button key={q} onClick={() => send(q)}
                        className="text-[11px] px-2.5 py-1 rounded-full border border-primary/30 bg-primary/5 text-primary hover:bg-primary/10">
                  {q}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={(e) => { e.preventDefault(); send(input); }}
                className="p-3 border-t border-border flex gap-2 items-center bg-card">
            <input value={input} onChange={(e) => setInput(e.target.value)}
                   placeholder="Ask anything…"
                   className="flex-1 bg-muted/40 border border-border rounded-lg px-3 py-2 text-sm outline-none focus:border-primary/50" />
            <button type="submit"
                    className="size-9 rounded-lg flex items-center justify-center text-primary-foreground"
                    style={{ background: "var(--gradient-primary)" }}>
              <Send className="size-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
