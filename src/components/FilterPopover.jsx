import { useEffect, useRef, useState } from "react";
import { Filter } from "lucide-react";

import { DEFAULT_FILTERS, countActiveFilters } from "../utils/filters";

const SORT_OPTIONS = [
  ["date", "Date & time"],
  ["createdAt", "Created"],
  ["updatedAt", "Last updated"],
  ["qty", "Qty"],
  ["type", "IN / OUT"],
  ["description", "Description"],
  ["techName", "Tech name"],
  ["pageNo", "Page no."],
  ["location", "Location"],
];


export default function FilterPopover({ filters, onApply }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(filters);
  const [error, setError] = useState("");
  const rootRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    const onKey = (event) => event.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const toggle = () => {
    if (!open) {
      setDraft(filters);
      setError("");
    }
    setOpen((v) => !v);
  };

  const apply = () => {
    if (draft.from && draft.to && draft.from > draft.to) {
      setError("'From' must be on or before 'To'");
      return;
    }
    onApply(draft);
    setOpen(false);
  };

  const reset = () => {
    onApply(DEFAULT_FILTERS);
    setOpen(false);
  };

  const active = countActiveFilters(filters);
  const set = (key) => (event) => setDraft((d) => ({ ...d, [key]: event.target.value }));

  return (
    <div className="relative" ref={rootRef}>
      <button type="button" className="btn-secondary w-full" onClick={toggle} aria-expanded={open}>
        <Filter className="size-5" />
        Filter
        {active > 0 && (
          <span className="flex size-5 items-center justify-center rounded-full bg-brand-600 text-xs text-white">
            {active}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-20 mt-2 w-[min(20rem,calc(100vw-2.5rem))] rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
          <p className="mb-1.5 text-sm font-semibold text-slate-700">IN / OUT</p>
          <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1">
            {["ALL", "IN", "OUT"].map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setDraft((d) => ({ ...d, type: option }))}
                className={`rounded-md py-1.5 text-sm font-semibold transition ${
                  draft.type === option ? "bg-white text-brand-600 shadow-sm" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {option === "ALL" ? "All" : option}
              </button>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <label className="text-sm font-semibold text-slate-700">
              From
              <input type="date" className="input mt-1.5 h-10 px-2 text-sm" value={draft.from} onChange={set("from")} />
            </label>
            <label className="text-sm font-semibold text-slate-700">
              To
              <input type="date" className="input mt-1.5 h-10 px-2 text-sm" value={draft.to} onChange={set("to")} />
            </label>
          </div>

          <div className="mt-4 grid grid-cols-[1fr_auto] gap-3">
            <label className="text-sm font-semibold text-slate-700">
              Sort by
              <select className="input mt-1.5 h-10 text-sm" value={draft.sortBy} onChange={set("sortBy")}>
                {SORT_OPTIONS.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-semibold text-slate-700">
              Order
              <select className="input mt-1.5 h-10 text-sm" value={draft.order} onChange={set("order")}>
                <option value="desc">Newest / Z–A</option>
                <option value="asc">Oldest / A–Z</option>
              </select>
            </label>
          </div>

          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

          <div className="mt-5 flex justify-end gap-2">
            <button type="button" className="btn-secondary h-9 text-sm" onClick={reset}>
              Reset
            </button>
            <button type="button" className="btn-primary h-9 text-sm" onClick={apply}>
              Apply
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
