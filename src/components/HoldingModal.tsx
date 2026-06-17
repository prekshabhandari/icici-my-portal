import { useState } from "react";
import { X } from "lucide-react";
import { useWealth, type AssetType, type Holding } from "@/lib/store";
import { toast } from "sonner";

const TYPES: AssetType[] = ["Stock", "MF", "ETF", "Bond", "Gold", "NPS", "Cash"];

export function HoldingModal({ initial, onClose }: { initial?: Holding; onClose: () => void }) {
  const { addHolding, updateHolding, removeHolding } = useWealth();
  const [draft, setDraft] = useState<Omit<Holding, "id">>(
    initial ?? { symbol: "", name: "", type: "Stock", qty: 0, avgPrice: 0, ltp: 0 },
  );

  const save = () => {
    if (!draft.symbol || !draft.name || draft.qty <= 0) {
      toast.error("Fill symbol, name and quantity");
      return;
    }
    const ltp = draft.ltp || draft.avgPrice;
    if (initial) {
      updateHolding(initial.id, { ...draft, ltp });
      toast.success("Holding updated");
    } else {
      addHolding({ ...draft, ltp });
      toast.success("Holding added to portfolio");
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-background/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md surface p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-lg">{initial ? "Edit Holding" : "Add Holding"}</h2>
          <button onClick={onClose} className="size-8 rounded-lg border border-border flex items-center justify-center"><X className="size-4" /></button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Symbol">
            <input value={draft.symbol} onChange={(e) => setDraft({ ...draft, symbol: e.target.value.toUpperCase() })}
                   placeholder="RELIANCE.NS" className={inputCls} />
          </Field>
          <Field label="Type">
            <select value={draft.type} onChange={(e) => setDraft({ ...draft, type: e.target.value as AssetType })} className={inputCls}>
              {TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </Field>
        </div>
        <Field label="Name">
          <input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="Reliance Industries Ltd" className={inputCls} />
        </Field>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Quantity"><input type="number" value={draft.qty || ""} onChange={(e) => setDraft({ ...draft, qty: +e.target.value })} className={inputCls} /></Field>
          <Field label="Avg Buy ₹"><input type="number" value={draft.avgPrice || ""} onChange={(e) => setDraft({ ...draft, avgPrice: +e.target.value })} className={inputCls} /></Field>
          <Field label="LTP ₹"><input type="number" value={draft.ltp || ""} onChange={(e) => setDraft({ ...draft, ltp: +e.target.value })} className={inputCls} /></Field>
        </div>

        <div className="flex gap-2 pt-2">
          {initial && (
            <button onClick={() => { removeHolding(initial.id); toast.success("Holding removed"); onClose(); }}
                    className="px-4 py-2.5 rounded-lg text-sm font-semibold border border-destructive/40 text-destructive hover:bg-destructive/10">Delete</button>
          )}
          <button onClick={onClose} className="flex-1 px-4 py-2.5 rounded-lg text-sm font-semibold border border-border hover:bg-muted">Cancel</button>
          <button onClick={save} className="flex-1 px-4 py-2.5 rounded-lg text-sm font-semibold text-primary-foreground glow" style={{ background: "var(--gradient-primary)" }}>Save</button>
        </div>
      </div>
    </div>
  );
}

const inputCls = "w-full bg-muted/40 border border-border rounded-lg px-3 py-2 text-sm outline-none focus:border-primary/50";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-[11px] uppercase tracking-widest text-muted-foreground font-semibold">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  );
}
