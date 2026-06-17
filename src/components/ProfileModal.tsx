import { useState } from "react";
import { X, User, Camera } from "lucide-react";
import { useWealth, type Profile } from "@/lib/store";
import { toast } from "sonner";

export function ProfileModal({ onClose }: { onClose: () => void }) {
  const { profile, updateProfile } = useWealth();
  const [draft, setDraft] = useState<Profile>(profile);

  const set = <K extends keyof Profile>(k: K, v: Profile[K]) =>
    setDraft((d) => ({ ...d, [k]: v }));

  const onPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => set("avatarDataUrl", r.result as string);
    r.readAsDataURL(f);
  };

  const save = () => {
    updateProfile(draft);
    toast.success("Profile updated");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-background/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-lg surface p-6 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-xl flex items-center gap-2"><User className="size-5" /> Profile Settings</h2>
          <button onClick={onClose} className="size-8 rounded-lg border border-border flex items-center justify-center"><X className="size-4" /></button>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative">
            {draft.avatarDataUrl ? (
              <img src={draft.avatarDataUrl} alt="" className="size-20 rounded-2xl object-cover border border-border" />
            ) : (
              <div className="size-20 rounded-2xl flex items-center justify-center text-2xl font-bold text-primary-foreground" style={{ background: "var(--gradient-primary)" }}>
                {draft.firstName[0]}{draft.lastName[0]}
              </div>
            )}
            <label className="absolute -bottom-1 -right-1 size-7 rounded-full bg-card border border-border flex items-center justify-center cursor-pointer hover:bg-muted">
              <Camera className="size-3.5" />
              <input type="file" accept="image/*" className="hidden" onChange={onPhoto} />
            </label>
          </div>
          <div className="text-sm text-muted-foreground">Upload a profile photo (JPG/PNG).</div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="First Name"><input value={draft.firstName} onChange={(e) => set("firstName", e.target.value)} className={inputCls} /></Field>
          <Field label="Last Name"><input value={draft.lastName} onChange={(e) => set("lastName", e.target.value)} className={inputCls} /></Field>
        </div>
        <Field label="Email"><input value={draft.email} onChange={(e) => set("email", e.target.value)} className={inputCls} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Phone"><input value={draft.phone} onChange={(e) => set("phone", e.target.value)} className={inputCls} /></Field>
          <Field label="PAN (masked)">
            <input value={draft.pan} onChange={(e) => set("pan", e.target.value.toUpperCase())} maxLength={10} className={inputCls} />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Risk Profile">
            <select value={draft.risk} onChange={(e) => set("risk", e.target.value as Profile["risk"])} className={inputCls}>
              <option>Conservative</option><option>Moderate</option><option>Aggressive</option>
            </select>
          </Field>
          <Field label="Investment Experience">
            <select value={draft.experience} onChange={(e) => set("experience", e.target.value as Profile["experience"])} className={inputCls}>
              <option>Beginner</option><option>Intermediate</option><option>Expert</option>
            </select>
          </Field>
        </div>

        <div className="flex gap-2 pt-2">
          <button onClick={onClose} className="flex-1 px-4 py-2.5 rounded-lg text-sm font-semibold border border-border hover:bg-muted">Cancel</button>
          <button onClick={save} className="flex-1 px-4 py-2.5 rounded-lg text-sm font-semibold text-primary-foreground glow" style={{ background: "var(--gradient-primary)" }}>Save Changes</button>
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
