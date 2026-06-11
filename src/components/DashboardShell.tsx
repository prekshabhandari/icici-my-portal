import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  PieChart,
  Target,
  Users,
  Sparkles,
  ShieldAlert,
  CloudLightning,
  Zap,
  Bell,
  Search,
  TrendingUp,
  Download,
  Menu,
  X,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { exportWealthReport } from "@/lib/exportReport";
import { toast } from "sonner";
import { ChatBot } from "@/components/ChatBot";

const nav = [
  { to: "/", label: "Home", icon: LayoutDashboard },
  { to: "/portfolio", label: "Portfolio", icon: PieChart },
  { to: "/invest", label: "One-Touch Invest", icon: Zap },
  { to: "/goals", label: "Goals", icon: Target },
  { to: "/peers", label: "Peer Benchmark", icon: Users },
  { to: "/coach", label: "AI Wealth Coach", icon: Sparkles },
  { to: "/risk", label: "Risk", icon: ShieldAlert },
  { to: "/simulator", label: "Market Forecast", icon: CloudLightning },
] as const;

export function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [mobileOpen, setMobileOpen] = useState(false);

  // close drawer on route change
  useEffect(() => { setMobileOpen(false); }, [pathname]);

  const Sidebar = (
    <>
      <div className="px-6 py-5 flex items-center gap-3 border-b border-sidebar-border">
        <div className="size-10 rounded-xl flex items-center justify-center font-bold text-primary-foreground shrink-0"
             style={{ background: "var(--gradient-primary)" }}>
          iD
        </div>
        <div className="min-w-0">
          <div className="font-display font-bold leading-tight truncate">ICICI Direct</div>
          <div className="text-[11px] uppercase tracking-widest text-muted-foreground">Wealth Fitness</div>
        </div>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden ml-auto size-8 rounded-lg border border-border flex items-center justify-center"
          aria-label="Close menu"
        >
          <X className="size-4" />
        </button>
      </div>
      <nav className="p-3 space-y-1 flex-1 overflow-y-auto">
        {nav.map((n) => {
          const Icon = n.icon;
          const active = pathname === n.to;
          return (
            <Link
              key={n.to}
              to={n.to}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                active
                  ? "bg-primary/15 text-primary border border-primary/30"
                  : "hover:bg-sidebar-accent/10 text-sidebar-foreground/80 border border-transparent"
              }`}
            >
              <Icon className="size-4 shrink-0" />
              <span className="font-medium truncate">{n.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="p-4 m-3 rounded-xl border border-primary/30 bg-primary/5">
        <div className="flex items-center gap-2 text-primary text-xs font-semibold uppercase tracking-wider">
          <TrendingUp className="size-3.5" /> Wealth Score
        </div>
        <div className="mt-2 text-3xl font-display font-bold gradient-text">82</div>
        <div className="text-xs text-muted-foreground">Excellent — top 18%</div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 border-r border-sidebar-border bg-sidebar text-sidebar-foreground flex-col">
        {Sidebar}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-72 max-w-[85vw] bg-sidebar text-sidebar-foreground border-r border-sidebar-border flex flex-col animate-in slide-in-from-left">
            {Sidebar}
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-border flex items-center gap-2 sm:gap-3 px-3 sm:px-6 bg-background/60 backdrop-blur-xl sticky top-0 z-30">
          <button
            onClick={() => setMobileOpen(true)}
            className="lg:hidden size-9 rounded-lg border border-border flex items-center justify-center shrink-0"
            aria-label="Open menu"
          >
            <Menu className="size-4" />
          </button>

          <div className="hidden md:flex items-center gap-3 flex-1 max-w-md min-w-0">
            <Search className="size-4 text-muted-foreground shrink-0" />
            <input
              placeholder="Search stocks, mutual funds, goals…"
              className="bg-transparent outline-none text-sm w-full placeholder:text-muted-foreground"
            />
          </div>

          {/* Mobile brand */}
          <div className="md:hidden flex items-center gap-2 min-w-0 flex-1">
            <div className="size-8 rounded-lg flex items-center justify-center font-bold text-primary-foreground text-xs shrink-0"
                 style={{ background: "var(--gradient-primary)" }}>iD</div>
            <div className="font-display font-bold text-sm truncate">ICICI Direct</div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 ml-auto shrink-0">
            <button
              onClick={() => {
                exportWealthReport("Preksha Bhandari");
                toast.success("Wealth report downloaded", { description: "Your branded PDF is ready." });
              }}
              className="hidden sm:inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-primary-foreground glow"
              style={{ background: "var(--gradient-primary)" }}
            >
              <Download className="size-3.5" /> Export PDF
            </button>
            <button
              onClick={() => {
                exportWealthReport("Preksha Bhandari");
                toast.success("Wealth report downloaded");
              }}
              className="sm:hidden size-9 rounded-lg border border-border flex items-center justify-center"
              aria-label="Export PDF"
            >
              <Download className="size-4" />
            </button>
            <button className="relative size-9 rounded-lg border border-border flex items-center justify-center hover:bg-muted transition">
              <Bell className="size-4" />
              <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-primary glow" />
            </button>
            <div className="flex items-center gap-3">
              <div className="text-right hidden lg:block">
                <div className="text-sm font-semibold">Preksha Bhandari</div>
                <div className="text-[11px] text-muted-foreground">Premium · KYC ✓</div>
              </div>
              <div className="size-9 rounded-full font-semibold text-sm flex items-center justify-center text-primary-foreground shrink-0"
                   style={{ background: "var(--gradient-primary)" }}>
                PB
              </div>
            </div>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-4 sm:space-y-6 overflow-x-hidden">{children}</main>
      </div>
      <ChatBot />
    </div>
  );
}
