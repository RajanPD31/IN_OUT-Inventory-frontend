import { ArrowDownToLine, ArrowUpFromLine, CalendarCheck, Layers } from "lucide-react";

const CARDS = [
  { key: "total", label: "Total Records", icon: Layers, type: "ALL", tone: "from-brand-600 to-navy-800 text-white", chip: "bg-white/15 text-white", sub: "text-white/75" },
  { key: "inCount", label: "IN Entries", icon: ArrowDownToLine, type: "IN", tone: "bg-white", chip: "bg-emerald-100 text-emerald-700", sub: "text-slate-500", bar: "bg-emerald-500" },
  { key: "outCount", label: "OUT Entries", icon: ArrowUpFromLine, type: "OUT", tone: "bg-white", chip: "bg-red-100 text-red-600", sub: "text-slate-500", bar: "bg-red-500" },
  { key: "todayCount", label: "Entries Today", icon: CalendarCheck, tone: "bg-white", chip: "bg-amber-100 text-amber-700", sub: "text-slate-500", bar: "bg-amber-500" },
];

// Clicking All / IN / OUT cards switches the grid's sheet tab.
export default function StatCards({ stats, loading, activeType, onSelectType }) {
  return (
    <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
      {CARDS.map(({ key, label, icon: Icon, type, tone, chip, sub, bar }) => {
        const value = stats?.[key];
        const share = stats && stats.total > 0 && (key === "inCount" || key === "outCount") ? Math.round((value / stats.total) * 100) : null;
        const clickable = Boolean(type);
        const selected = clickable && activeType === type;
        const isGradient = tone.startsWith("from-");

        return (
          <button
            key={key}
            type="button"
            disabled={!clickable}
            onClick={() => clickable && onSelectType(type)}
            className={`relative overflow-hidden rounded-xl border p-4 text-left shadow-sm transition sm:p-5 ${
              isGradient ? `bg-gradient-to-br ${tone} border-transparent` : `${tone} border-slate-200`
            } ${clickable ? "cursor-pointer hover:-translate-y-0.5 hover:shadow-md" : "cursor-default"} ${
              selected ? "ring-2 ring-brand-500 ring-offset-2 ring-offset-slate-100" : ""
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className={`text-sm font-medium ${sub}`}>{label}</p>
                <p className={`mt-1.5 text-3xl font-bold tabular-nums ${isGradient ? "" : "text-navy-900"}`}>
                  {loading && value === undefined ? <span className="inline-block h-8 w-14 animate-pulse rounded bg-slate-200/60" /> : (value ?? "–")}
                </p>
              </div>
              <span className={`flex size-11 items-center justify-center rounded-xl ${chip}`}>
                <Icon className="size-6" />
              </span>
            </div>

            {bar && (
              <div className="mt-3">
                <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div className={`h-full rounded-full ${bar} transition-all`} style={{ width: `${share ?? (key === "todayCount" && value ? 100 : 0)}%` }} />
                </div>
                <p className="mt-1.5 text-xs text-slate-500">
                  {share !== null ? `${share}% of all records` : key === "todayCount" ? "Recorded on today's date" : " "}
                </p>
              </div>
            )}
            {!bar && <p className={`mt-3 text-xs ${sub}`}>{selected ? "Showing all records" : "Click to show all records"}</p>}
          </button>
        );
      })}
    </div>
  );
}
