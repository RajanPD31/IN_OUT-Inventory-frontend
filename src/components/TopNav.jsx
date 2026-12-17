import { useEffect, useRef, useState } from "react";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Box,
  CalendarCheck,
  ChevronDown,
  Clock,
  Eye,
  Layers,
  LogIn,
  LogOut,
  ShieldCheck,
} from "lucide-react";

import useClock from "../hooks/useClock";

// Sticky top navigation: brand, live stat chips, clock and the user menu.
// Replaces the old sidebar, page header and summary cards.

const CHIPS = [
  { key: "total", label: "Total", icon: Layers, type: "ALL", tone: "text-sky-300", ring: "ring-sky-400/60" },
  { key: "inCount", label: "IN", icon: ArrowDownToLine, type: "IN", tone: "text-emerald-300", ring: "ring-emerald-400/60" },
  { key: "outCount", label: "OUT", icon: ArrowUpFromLine, type: "OUT", tone: "text-rose-300", ring: "ring-rose-400/60" },
  { key: "todayCount", label: "Today", icon: CalendarCheck, tone: "text-amber-300" },
];

function StatChips({ stats, loading, activeType, onSelectType, className = "" }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {CHIPS.map(({ key, label, icon: Icon, type, tone, ring }) => {
        const value = stats?.[key];
        const clickable = Boolean(type);
        const selected = clickable && activeType === type;
        const content = (
          <>
            <Icon className={`size-4 ${tone}`} />
            <span className="text-white/70">{label}</span>
            <span className="font-bold tabular-nums text-white">
              {loading && value === undefined ? <span className="inline-block h-3.5 w-5 animate-pulse rounded bg-white/20 align-middle" /> : (value ?? "–")}
            </span>
          </>
        );
        const base = "flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm ring-1 transition";
        return clickable ? (
          <button
            key={key}
            type="button"
            onClick={() => onSelectType(type)}
            aria-pressed={selected}
            title={type === "ALL" ? "Show all records" : `Show only ${label} records`}
            className={`${base} ${selected ? `bg-white/15 ${ring}` : "bg-white/5 ring-white/10 hover:bg-white/10"}`}
          >
            {content}
          </button>
        ) : (
          <span key={key} className={`${base} bg-white/5 ring-white/10`}>
            {content}
          </span>
        );
      })}
    </div>
  );
}

function NavClock() {
  const now = useClock(1000);
  const time = now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
  const date = now.toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", month: "short", year: "numeric" });
  return (
    <div className="hidden items-center gap-2.5 rounded-xl bg-white/5 px-3 py-1.5 ring-1 ring-white/10 lg:flex" role="timer">
      <Clock className="size-4 text-sky-300" />
      <div className="leading-tight">
        <p className="text-sm font-semibold tabular-nums text-white">{time}</p>
        <p className="text-[11px] text-white/60">{date}</p>
      </div>
    </div>
  );
}

function UserMenu({ isAdmin, user, onLogout, onAdminLogin }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const name = isAdmin ? (user?.username ?? "Admin") : "Viewer";

  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (event) => !rootRef.current?.contains(event.target) && setOpen(false);
    const onKey = (event) => event.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const item = "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium transition";

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-2.5 rounded-xl py-1 pl-1 pr-2 transition hover:bg-white/10"
      >
        <span
          className={`flex size-9 items-center justify-center rounded-full text-sm font-bold text-white ring-2 ring-white/20 ${
            isAdmin ? "bg-gradient-to-br from-brand-500 to-violet-600" : "bg-gradient-to-br from-amber-400 to-orange-500"
          }`}
        >
          {name.slice(0, 1).toUpperCase()}
        </span>
        <span className="hidden text-left leading-tight sm:block">
          <span className="block text-sm font-semibold capitalize text-white">{name}</span>
          <span className="flex items-center gap-1 text-[11px] text-white/60">
            {isAdmin ? <ShieldCheck className="size-3" /> : <Eye className="size-3" />}
            {isAdmin ? "Admin access" : "View only"}
          </span>
        </span>
        <ChevronDown className={`size-4 text-white/60 transition ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div role="menu" className="absolute right-0 z-50 mt-2 w-60 rounded-xl border border-slate-200 bg-white p-1.5 text-slate-700 shadow-xl">
          <div className="border-b border-slate-100 px-3 pb-2.5 pt-1.5">
            <p className="font-semibold capitalize text-slate-900">{name}</p>
            <p className="text-xs text-slate-500">{isAdmin ? "Can add, edit and delete records" : "Read-only access"}</p>
          </div>
          <div className="pt-1.5">
            {!isAdmin && (
              <button type="button" role="menuitem" onClick={onAdminLogin} className={`${item} hover:bg-brand-50 hover:text-brand-700`}>
                <LogIn className="size-4" /> Admin login
              </button>
            )}
            <button type="button" role="menuitem" onClick={onLogout} className={`${item} text-red-600 hover:bg-red-50`}>
              <LogOut className="size-4" /> {isAdmin ? "Log out" : "Exit"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TopNav({ stats, statsLoading, activeType, onSelectType, isAdmin, user, onLogout, onAdminLogin }) {
  return (
    <header className="sticky top-0 z-30 bg-gradient-to-r from-navy-950 via-navy-900 to-navy-800 text-white shadow-lg shadow-navy-950/20">
      <div className="mx-auto flex max-w-[1600px] items-center gap-4 px-4 py-2.5 sm:px-6">
        {/* Brand */}
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 shadow-md shadow-brand-900/40 ring-1 ring-white/20">
            <Box className="size-5.5" strokeWidth={1.8} />
          </span>
          <div className="min-w-0 leading-tight">
            <p className="truncate font-bold tracking-tight">Material Management</p>
            <p className="truncate text-xs text-white/60">Material IN / OUT Register</p>
          </div>
        </div>

        {/* Stats (wide screens) */}
        <StatChips
          stats={stats}
          loading={statsLoading}
          activeType={activeType}
          onSelectType={onSelectType}
          className="ml-auto hidden xl:flex"
        />

        <div className="ml-auto flex items-center gap-2 xl:ml-0">
          <NavClock />
          <UserMenu isAdmin={isAdmin} user={user} onLogout={onLogout} onAdminLogin={onAdminLogin} />
        </div>
      </div>

      {/* Stats (smaller screens): their own scrollable row */}
      <div className="border-t border-white/10 xl:hidden">
        <StatChips
          stats={stats}
          loading={statsLoading}
          activeType={activeType}
          onSelectType={onSelectType}
          className="mx-auto max-w-[1600px] overflow-x-auto px-4 py-2 sm:px-6"
        />
      </div>
    </header>
  );
}
