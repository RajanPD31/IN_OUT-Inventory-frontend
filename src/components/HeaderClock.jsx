import useClock from "../hooks/useClock";

const pad = (n) => String(n).padStart(2, "0");

const greetingFor = (hour) => (hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening");

// Live date/time card for the dashboard header: calendar tile + ticking clock.
export default function HeaderClock() {
  const now = useClock(1000);

  const month = now.toLocaleDateString("en-GB", { month: "short" }).toUpperCase();
  const weekday = now.toLocaleDateString("en-GB", { weekday: "long" });
  const hours12 = now.getHours() % 12 || 12;
  const meridiem = now.getHours() < 12 ? "AM" : "PM";

  return (
    <div
      className="hidden items-center gap-3.5 rounded-2xl border border-slate-200 bg-white/90 py-2 pl-2 pr-5 shadow-sm backdrop-blur md:flex"
      role="timer"
      aria-label={now.toLocaleString("en-GB", { dateStyle: "full", timeStyle: "short" })}
    >
      {/* Calendar tile */}
      <div className="w-14 overflow-hidden rounded-xl text-center shadow-sm ring-1 ring-slate-200">
        <div className="bg-gradient-to-r from-brand-600 to-navy-800 py-0.5 text-[11px] font-bold tracking-widest text-white">{month}</div>
        <div className="bg-white pb-1 pt-0.5 text-2xl font-bold leading-tight tabular-nums text-navy-900">{now.getDate()}</div>
      </div>

      <div>
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-bold leading-none tabular-nums text-navy-900">
            {pad(hours12)}:{pad(now.getMinutes())}
          </span>
          <span className="w-5 text-sm font-semibold tabular-nums text-slate-400">:{pad(now.getSeconds())}</span>
          <span className="ml-0.5 rounded-md bg-brand-50 px-1.5 py-0.5 text-[11px] font-bold text-brand-700 ring-1 ring-brand-100">{meridiem}</span>
        </div>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
          </span>
          {weekday}, {now.getFullYear()} · {greetingFor(now.getHours())}
        </p>
      </div>
    </div>
  );
}
