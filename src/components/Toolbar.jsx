import { Download, Loader2, Plus, Search, X } from "lucide-react";

import FilterPopover from "./FilterPopover";

export default function Toolbar({ isAdmin, search, onSearch, filters, onFilters, onAdd, onExport, exporting }) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
      {isAdmin && (
        <button type="button" className="btn-primary px-5" onClick={onAdd}>
          <Plus className="size-5" />
          Add New Record
        </button>
      )}

      <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center lg:justify-end">
        <div className="relative sm:flex-1 lg:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            className="input pl-11 pr-9 [&::-webkit-search-cancel-button]:hidden"
            placeholder="Search by description, tech name…"
            value={search}
            maxLength={100}
            onChange={(e) => onSearch(e.target.value)}
            aria-label="Search records"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearch("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-600"
              aria-label="Clear search"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:flex">
          <FilterPopover filters={filters} onApply={onFilters} />
          <button type="button" className="btn-secondary" onClick={onExport} disabled={exporting}>
            {exporting ? <Loader2 className="size-5 animate-spin" /> : <Download className="size-5" />}
            Export
          </button>
        </div>
      </div>
    </div>
  );
}
