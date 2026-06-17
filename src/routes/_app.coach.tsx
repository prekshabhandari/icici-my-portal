import { createFileRoute } from "@tanstack/react-router";
import { Sparkles, Send, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { askWealthAI } from "@/lib/ai.functions";
import { useWealth, selectPortfolioStats, formatINR } from "@/lib/store";

export const Route = createFileRoute("/_app/coach")({
  head: () => ({ meta: [{ title: "AI Wealth Coach · ICICI Direct" }] }),
  component: Coach,
});

const SUGGESTIONS = [
  "Am I on track for retirement?",
  "How can I improve returns?",
  "Is my portfolio diversified?",
  "What sectors look attractive today?",
  "Should I increase my SIPs?",
  "Why is my portfolio underperforming?",
];

const CATEGORIES: { t: string; s: string; q: string }[] = [
  { t: "Portfolio Review", s: "Performance, attribution, drag", q: "Give me a quick performance review of my portfolio and biggest drags." },
  { t: "Risk Analysis", s: "Volatility, concentration", q: "Analyze my portfolio risk and concentration." },
  { t: "Goal Planning", s: "Retirement & wealth creation", q: "Am I on track for my retirement and home-purchase goals?" },
  { t: "Diversification", s: "Asset & sector spread", q: "Is my portfolio diversified across asset classes and sectors?" },
  { t: "Opportunities", s: "New IPOs, MFs, bonds", q: "What new investment opportunities should I look at this week?" },
];

function Coach() {
  const { profile, holdings, goals, chat, pushChat, clearChat } = useWealth();
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const ask = useServerFn(askWealthAI);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [chat, typing]);

  const send = async (text: string) => {
    if (!text.trim() || typing) return;
    pushChat({ role: "user", text, ts: Date.now() });
    setInput("");
    setTyping(true);
    try {
      const stats = selectPortfolioStats(useWealth.getState());
      const ctx = `Investor: ${profile.firstName} ${profile.lastName} · Risk: ${profile.risk}
Portfolio: ${formatINR(stats.current)} current, ${formatINR(stats.invested)} invested, gain ${stats.gainPct.toFixed(1)}%.
Holdings: ${holdings.map((h) => `${h.name} ${h.type} qty=${h.qty} ltp=${h.ltp}`).join("; ")}.
Goals: ${goals.map((g) => `${g.name}: ${Math.round(g.current/g.target*100)}% of ${formatINR(g.target,{compact:true})} by ${g.byYear}`).join("; ")}.`;
      const history = useWealth.getState().chat.slice(-10).map((m) => ({ role: m.role, content: m.text }));
      const res = await ask({ data: { messages: [...history, { role: "user", content: text }], context: ctx } });
      pushChat({ role: "assistant", text: res.text, ts: Date.now() });
    } catch (e: any) {
      pushChat({ role: "assistant", text: `⚠️ ${e?.message ?? "AI service unavailable."}`, ts: Date.now() });
    } finally {
      setTyping(false);
    }
  };

  return (
    <>
      <header className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="size-12 rounded-2xl flex items-center justify-center text-primary-foreground glow" style={{ background: "var(--gradient-primary)" }}>
            <Sparkles className="size-6" />
          </div>
          <div>
            <h1 className="text-3xl font-display font-bold">AI Wealth Coach</h1>
            <p className="text-sm text-muted-foreground">Your personal financial advisor — context-aware on your portfolio, goals and risk.</p>
          </div>
        </div>
        <button onClick={clearChat} className="text-xs px-3 py-1.5 rounded-lg border border-border hover:bg-muted flex items-center gap-2">
          <RotateCcw className="size-3" /> New conversation
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 surface p-6 flex flex-col h-[560px]">
          <div className="flex-1 overflow-y-auto space-y-4 pr-2">
            {chat.length === 0 && (
              <div className="text-sm text-muted-foreground rounded-xl border border-border p-4 bg-muted/30">
                Hi {profile.firstName} — I've loaded your live portfolio, goals and risk profile. Ask anything specific, or pick a quick prompt below.
              </div>
            )}
            {chat.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap leading-relaxed ${m.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground border border-border"}`}>{m.text}</div>
              </div>
            ))}
            {typing && (
              <div className="flex justify-start">
                <div className="bg-muted border border-border rounded-2xl px-4 py-3 flex gap-1">
                  <span className="size-1.5 rounded-full bg-muted-foreground animate-bounce" />
                  <span className="size-1.5 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "0.15s" }} />
                  <span className="size-1.5 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "0.3s" }} />
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>
          <div className="mt-4 flex gap-2 flex-wrap">
            {SUGGESTIONS.map((s) => (
              <button key={s} onClick={() => send(s)} disabled={typing} className="text-xs px-3 py-1.5 rounded-full border border-primary/30 bg-primary/5 text-primary hover:bg-primary/10 disabled:opacity-50">{s}</button>
            ))}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="mt-3 flex gap-2 items-center border border-border rounded-xl px-4 py-2 bg-card">
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask your coach anything…" disabled={typing}
                   className="flex-1 bg-transparent outline-none text-sm disabled:opacity-50" />
            <button disabled={typing} className="size-9 rounded-lg flex items-center justify-center text-primary-foreground disabled:opacity-50" style={{ background: "var(--gradient-primary)" }}>
              <Send className="size-4" />
            </button>
          </form>
        </div>

        <div className="space-y-2">
          {CATEGORIES.map((c) => (
            <button key={c.t} onClick={() => send(c.q)} disabled={typing}
                    className="w-full text-left surface p-4 hover:border-primary/40 transition disabled:opacity-50">
              <div className="font-semibold text-sm">{c.t}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{c.s}</div>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
