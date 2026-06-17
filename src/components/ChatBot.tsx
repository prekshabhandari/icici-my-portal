import { useEffect, useRef, useState } from "react";
import { MessageCircle, Send, X, Sparkles, RotateCcw } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { askWealthAI } from "@/lib/ai.functions";
import { useWealth, selectPortfolioStats, formatINR } from "@/lib/store";

const QUICK = [
  "How is my portfolio doing?",
  "Best SIP for ₹5,000/mo?",
  "Tax saving options",
  "What is Nifty doing today?",
];

export function ChatBot() {
  const [open, setOpen] = useState(false);
  const { chat, pushChat, clearChat, profile, holdings, goals } = useWealth();
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const ask = useServerFn(askWealthAI);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [chat, typing, open]);

  const buildContext = () => {
    const s = useWealth.getState();
    const stats = selectPortfolioStats(s);
    return `Investor: ${profile.firstName} ${profile.lastName} · Risk: ${profile.risk} · Experience: ${profile.experience}
Portfolio: ${formatINR(stats.current)} current (${formatINR(stats.invested)} invested), gain ${formatINR(stats.gain)} (${stats.gainPct.toFixed(1)}%).
Asset mix: ${Object.entries(stats.byType).map(([k, v]) => `${k}=${formatINR(v as number, { compact: true })}`).join(", ")}.
Top holdings: ${holdings.slice(0, 5).map((h) => `${h.name} (${h.type}, qty ${h.qty}, LTP ₹${h.ltp})`).join("; ")}.
Goals: ${goals.map((g) => `${g.name} ${Math.round(g.current/g.target*100)}% of ${formatINR(g.target,{compact:true})} by ${g.byYear}`).join("; ")}.`;
  };

  const send = async (text: string) => {
    if (!text.trim() || typing) return;
    pushChat({ role: "user", text, ts: Date.now() });
    setInput("");
    setTyping(true);
    try {
      const history = useWealth.getState().chat
        .filter((m) => m.role === "user" || m.role === "assistant")
        .slice(-8)
        .map((m) => ({ role: m.role, content: m.text }));
      const res = await ask({ data: { messages: [...history, { role: "user", content: text }], context: buildContext() } });
      pushChat({ role: "assistant", text: res.text, ts: Date.now() });
    } catch (e: any) {
      pushChat({ role: "assistant", text: `⚠️ ${e?.message ?? "Couldn't reach the AI right now."}`, ts: Date.now() });
    } finally {
      setTyping(false);
    }
  };

  return (
    <>
      <button onClick={() => setOpen((o) => !o)}
              className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 size-12 sm:size-14 rounded-full text-primary-foreground flex items-center justify-center glow shadow-2xl transition-transform hover:scale-105"
              style={{ background: "var(--gradient-primary)" }} aria-label="Open assistant">
        {open ? <X className="size-5 sm:size-6" /> : <MessageCircle className="size-5 sm:size-6" />}
        {!open && <span className="absolute top-0 right-0 size-3 rounded-full bg-success border-2 border-background" />}
      </button>

      {open && (
        <div className="fixed bottom-20 right-4 left-4 sm:left-auto sm:bottom-24 sm:right-6 z-40 sm:w-[min(92vw,400px)] h-[min(75vh,600px)] surface flex flex-col overflow-hidden border-primary/30 shadow-2xl">
          <div className="p-4 border-b border-border flex items-center gap-3" style={{ background: "var(--gradient-hero)" }}>
            <div className="size-9 rounded-xl flex items-center justify-center text-primary-foreground" style={{ background: "var(--gradient-primary)" }}>
              <Sparkles className="size-4" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-display font-bold text-sm">iDirect AI Assistant</div>
              <div className="text-[11px] text-muted-foreground flex items-center gap-1">
                <span className="size-1.5 rounded-full bg-success" /> Live · uses your portfolio
              </div>
            </div>
            <button onClick={() => { clearChat(); }} className="size-7 rounded-lg border border-border hover:bg-muted flex items-center justify-center" title="Clear chat">
              <RotateCcw className="size-3" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {chat.length === 0 && (
              <div className="text-sm text-muted-foreground border border-border rounded-2xl p-3 bg-muted/30">
                Hi {profile.firstName} 👋 Ask me anything — portfolio review, market outlook, tax planning, or product picks. I use your live holdings and goals as context.
              </div>
            )}
            {chat.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${m.role === "user" ? "bg-primary text-primary-foreground rounded-br-sm" : "bg-muted text-foreground border border-border rounded-bl-sm"}`}>{m.text}</div>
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

          {chat.length === 0 && (
            <div className="px-3 pb-2 flex gap-1.5 flex-wrap">
              {QUICK.map((q) => (
                <button key={q} onClick={() => send(q)} className="text-[11px] px-2.5 py-1 rounded-full border border-primary/30 bg-primary/5 text-primary hover:bg-primary/10">{q}</button>
              ))}
            </div>
          )}

          <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="p-3 border-t border-border flex gap-2 items-center bg-card">
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask anything…" disabled={typing}
                   className="flex-1 bg-muted/40 border border-border rounded-lg px-3 py-2 text-sm outline-none focus:border-primary/50 disabled:opacity-50" />
            <button type="submit" disabled={typing} className="size-9 rounded-lg flex items-center justify-center text-primary-foreground disabled:opacity-50" style={{ background: "var(--gradient-primary)" }}>
              <Send className="size-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
