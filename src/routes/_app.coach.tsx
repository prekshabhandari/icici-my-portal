import { createFileRoute } from "@tanstack/react-router";
import { Sparkles, Send } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/_app/coach")({
  head: () => ({ meta: [{ title: "AI Wealth Coach · ICICI Direct" }] }),
  component: Coach,
});

const suggestions = [
  "Am I on track for retirement?",
  "How can I improve returns?",
  "Is my portfolio diversified?",
  "What are investors like me investing in?",
];

type Msg = { role: "coach" | "user"; text: string };
const seed: Msg[] = [
  { role: "coach", text: "Hi Preksha — your portfolio is up 16.8% (XIRR) and your Wealth Score is 82. Want a full review, or focus on a goal?" },
];

function Coach() {
  const [msgs, setMsgs] = useState<Msg[]>(seed);
  const [input, setInput] = useState("");

  const send = (text: string) => {
    if (!text.trim()) return;
    setMsgs((m) => [
      ...m,
      { role: "user", text },
      { role: "coach", text: "Based on your holdings, equity is 11% above your target allocation. I suggest moving ₹85,000 into ICICI Prudential Short Term Fund to rebalance. This keeps your retirement plan on track and reduces 1-year volatility by ~1.8%." },
    ]);
    setInput("");
  };

  return (
    <>
      <header className="flex items-center gap-3">
        <div className="size-12 rounded-2xl flex items-center justify-center text-primary-foreground glow"
             style={{ background: "var(--gradient-primary)" }}>
          <Sparkles className="size-6" />
        </div>
        <div>
          <h1 className="text-3xl font-display font-bold">AI Wealth Coach</h1>
          <p className="text-sm text-muted-foreground">Your personal financial advisor — powered by your portfolio data.</p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 surface p-6 flex flex-col h-[560px]">
          <div className="flex-1 overflow-y-auto space-y-4 pr-2">
            {msgs.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${
                  m.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-foreground border border-border"
                }`}>
                  {m.text}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 flex gap-2 flex-wrap">
            {suggestions.map((s) => (
              <button key={s} onClick={() => send(s)}
                      className="text-xs px-3 py-1.5 rounded-full border border-primary/30 bg-primary/5 text-primary hover:bg-primary/10">
                {s}
              </button>
            ))}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); send(input); }}
                className="mt-3 flex gap-2 items-center border border-border rounded-xl px-4 py-2 bg-card">
            <input value={input} onChange={(e) => setInput(e.target.value)}
                   placeholder="Ask your coach anything…"
                   className="flex-1 bg-transparent outline-none text-sm" />
            <button className="size-9 rounded-lg flex items-center justify-center text-primary-foreground"
                    style={{ background: "var(--gradient-primary)" }}>
              <Send className="size-4" />
            </button>
          </form>
        </div>

        <div className="space-y-4">
          {[
            ["Portfolio Review", "Performance, attribution, drag"],
            ["Risk Analysis", "Volatility, concentration"],
            ["Goal Planning", "Retirement & wealth creation"],
            ["Diversification", "Asset & sector spread"],
            ["Opportunities", "New IPOs, MFs, bonds"],
          ].map(([t, s]) => (
            <div key={t} className="surface p-4 hover:border-primary/40 transition cursor-pointer">
              <div className="font-semibold text-sm">{t}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{s}</div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
