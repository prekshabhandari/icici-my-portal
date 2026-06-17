import { useState } from "react";
import { X } from "lucide-react";
import { useWealth, type Goal } from "@/lib/store";
import { toast } from "sonner";

const TEMPLATES: Goal["template"][] = ["Retirement", "House", "Car", "Education", "Vacation", "Custom"];

export function GoalModal({ initial, onClose }: { initial?: Goal; onClose: () => void }) {
  const { addGoal, updateGoal, removeGoal } = useWealth();
  const [d, setD] = useState<Omit<Goal, "id">>(
    initial ?? { name: "", template: "Retirement", target: 1000000, current: 0, monthlySip: 5000, byYear: new Date().getFullYear() + 10 },
  );

  const save = () => {
    if (!d.name || d.target <= 0) { toast.error("Name and target required"); return; }
    if (initial) { updateGoal(initial.id, d); toast.success("Goal updated"); }
    else { addGoal(d); toast.success("Goal created"); }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-background/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md surface p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-lg">{initial ? "Edit Goal" : "New Goal"}</h2>
          <button onClick={onClose} className="size-8 rounded-lg border border-border flex items-center justify-center"><X className="size-4" /></button>
        </div>
        <Field label="Template">
          <div className="grid grid-cols-3 gap-2">
            {TEMPLATES.map((t) => (
              <button key={t} onClick={() => setD({ ...d, template: t, name: d.name || t })}
                      className={`px-2 py-1.5 rounded-lg text-xs font-semibold border ${d.template === t ? "border-primary text-primary bg-primary/10" : "border-border text-muted-foreground hover:bg-muted"}`}>{t}</button>
            ))}
          </div>
        </Field>
        <Field label="Name"><input value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} className={inputCls} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Target Amount (₹)"><input type="number" value={d.target || ""} onChange={(e) => setD({ ...d, target: +e.target.value })} className={inputCls} /></Field>
          <Field label="Already Saved (₹)"><input type="number" value={d.current || ""} onChange={(e) => setD({ ...d, current: +e.target.value })} className={inputCls} /></Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Monthly SIP (₹)"><input type="number" value={d.monthlySip || ""} onChange={(e) => setD({ ...d, monthlySip: +e.target.value })} className={inputCls} /></Field>
          <Field label="Target Year"><input type="number" value={d.byYear || ""} onChange={(e) => setD({ ...d, byYear: +e.target.value })} className={inputCls} /></Field>
        </div>
        <div className="flex gap-2 pt-2">
          {initial && (
            <button onClick={() => { removeGoal(initial.id); toast.success("Goal removed"); onClose(); }}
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
