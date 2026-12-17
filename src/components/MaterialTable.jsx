import { ArrowDown, ArrowUp, ChevronsUpDown, Inbox, Pencil, RefreshCw, Trash2 } from "lucide-react";

import { formatDisplayDate, formatQty, orDash } from "../utils/format";

// Records table in the layout of the original design template:
// # | Date | Time | Description | Qty | IN/OUT | Tech Name | Page No. |
// Gatepass No. | Invoice No. | Location | Actions.
// On phones the same fields are shown as cards.

const COLUMNS = [
  { key: "index", label: "#", className: "w-14 text-center" },
  { key: "date", label: "Date", sortKey: "date" },
  { key: "time", label: "Time" },
  { key: "description", label: "Description", sortKey: "description" },
  { key: "qty", label: "Qty", sortKey: "qty" },
  { key: "type", label: "IN/OUT", sortKey: "type" },
  { key: "techName", label: "Tech Name", sortKey: "techName" },
  { key: "pageNo", label: "Page No.", sortKey: "pageNo" },
  { key: "gatepassNo", label: "Gatepass No." },
  { key: "invoiceNo", label: "Invoice No." },
  { key: "location", label: "Location", sortKey: "location" },
];

function TypeBadge({ type }) {
  const isIn = type === "IN";
  return (
    <span
      className={`inline-flex min-w-12 items-center justify-center rounded-full px-3 py-1 text-xs font-bold tracking-wide ring-1 ring-inset ${
        isIn ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : "bg-red-50 text-red-600 ring-red-200"
      }`}
    >
      {type}
    </span>
  );
}

function SortHeader({ column, sort, onSort }) {
  if (!column.sortKey) return column.label;
  const active = sort.sortBy === column.sortKey;
  const Icon = !active ? ChevronsUpDown : sort.order === "asc" ? ArrowUp : ArrowDown;
  return (
    <button type="button" onClick={() => onSort(column.sortKey)} className="group inline-flex items-center gap-1.5 hover:text-brand-700">
      {column.label}
      <Icon className={`size-3.5 transition ${active ? "text-brand-600" : "text-slate-300 group-hover:text-slate-500"}`} />
    </button>
  );
}

function ActionButtons({ record, onEdit, onDelete, size = "size-8" }) {
  return (
    <div className="flex items-center justify-center gap-2">
      <button
        type="button"
        onClick={() => onEdit(record)}
        className={`flex ${size} items-center justify-center rounded-lg bg-brand-600 text-white shadow-sm shadow-brand-600/30 transition hover:-translate-y-px hover:bg-brand-700 hover:shadow-md`}
        aria-label={`Edit ${record.description}`}
        title="Edit"
      >
        <Pencil className="size-4" />
      </button>
      <button
        type="button"
        onClick={() => onDelete(record)}
        className={`flex ${size} items-center justify-center rounded-lg bg-red-600 text-white shadow-sm shadow-red-600/30 transition hover:-translate-y-px hover:bg-red-700 hover:shadow-md`}
        aria-label={`Delete ${record.description}`}
        title="Delete"
      >
        <Trash2 className="size-4" />
      </button>
    </div>
  );
}

function EmptyState({ error, hasFilters, onRetry }) {
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <span className={`flex size-14 items-center justify-center rounded-2xl ${error ? "bg-red-50" : "bg-slate-100"}`}>
        <Inbox className={`size-7 ${error ? "text-red-400" : "text-slate-400"}`} />
      </span>
      <p className="mt-4 font-semibold text-slate-800">{error ? "Could not load records" : hasFilters ? "No matching records" : "No records yet"}</p>
      <p className="mt-1 max-w-sm text-sm text-slate-500">
        {error ?? (hasFilters ? "Try a different search, or clear the filters." : "Records you add will appear here.")}
      </p>
      {error && (
        <button type="button" onClick={onRetry} className="btn-secondary mt-5 h-9 text-sm">
          <RefreshCw className="size-4" /> Try again
        </button>
      )}
    </div>
  );
}

const cell = "whitespace-nowrap border-b border-slate-100 px-4 py-3.5";

export default function MaterialTable({ records, loading, error, isAdmin, startIndex, sort, onSort, onEdit, onDelete, onRetry, hasFilters }) {
  const showSkeleton = loading && records.length === 0;
  const showEmpty = !loading && records.length === 0;
  const refreshing = loading && records.length > 0;
  const columnCount = COLUMNS.length + (isAdmin ? 1 : 0);

  return (
    <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      {refreshing && (
        <div className="absolute inset-x-0 top-0 z-20 h-0.5 overflow-hidden bg-brand-100" aria-hidden="true">
          <div className="h-full w-1/3 animate-pulse bg-brand-600" />
        </div>
      )}

      {showEmpty && <EmptyState error={error} hasFilters={hasFilters} onRetry={onRetry} />}

      {/* Desktop / tablet: the template table */}
      {!showEmpty && (
        <div className="hidden max-h-[70vh] overflow-auto md:block">
          <table className="w-full min-w-[1100px] border-separate border-spacing-0 text-left text-[15px]">
            <thead>
              <tr>
                {COLUMNS.map((column) => (
                  <th
                    key={column.key}
                    scope="col"
                    className={`sticky top-0 z-10 whitespace-nowrap border-b border-slate-200 bg-slate-50 px-4 py-3.5 text-sm font-semibold text-slate-800 ${column.className ?? ""}`}
                  >
                    <SortHeader column={column} sort={sort} onSort={onSort} />
                  </th>
                ))}
                {isAdmin && (
                  <th scope="col" className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50 px-4 py-3.5 text-center text-sm font-semibold text-slate-800">
                    Actions
                  </th>
                )}
              </tr>
            </thead>

            <tbody className={`text-slate-700 transition-opacity ${refreshing ? "opacity-60" : ""}`}>
              {showSkeleton &&
                Array.from({ length: 6 }, (_, r) => (
                  <tr key={`sk-${r}`}>
                    {Array.from({ length: columnCount }, (_, c) => (
                      <td key={c} className={cell}>
                        <div className="h-4 animate-pulse rounded bg-slate-100" style={{ width: `${45 + ((r * 5 + c * 11) % 45)}%` }} />
                      </td>
                    ))}
                  </tr>
                ))}

              {records.map((record, index) => (
                <tr key={record.id} className="transition-colors odd:bg-white even:bg-slate-50/50 hover:bg-brand-50/60">
                  <td className={`${cell} text-center text-sm font-medium tabular-nums text-slate-500`}>{startIndex + index + 1}</td>
                  <td className={`${cell} tabular-nums`}>{formatDisplayDate(record.date)}</td>
                  <td className={`${cell} tabular-nums text-slate-600`}>{record.time}</td>
                  <td className={`${cell} max-w-[16rem] truncate font-medium text-slate-900`} title={record.description}>
                    {record.description}
                  </td>
                  <td className={`${cell} font-semibold tabular-nums text-slate-900`}>{formatQty(record.qty)}</td>
                  <td className={cell}>
                    <TypeBadge type={record.type} />
                  </td>
                  <td className={`${cell} max-w-[11rem] truncate`} title={record.techName}>
                    {record.techName}
                  </td>
                  <td className={`${cell} tabular-nums`}>{record.pageNo}</td>
                  <td className={cell}>{orDash(record.gatepassNo)}</td>
                  <td className={cell}>{orDash(record.invoiceNo)}</td>
                  <td className={`${cell} max-w-[12rem] truncate`} title={record.location}>
                    {record.location}
                  </td>
                  {isAdmin && (
                    <td className={cell}>
                      <ActionButtons record={record} onEdit={onEdit} onDelete={onDelete} />
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Phones: same fields as cards */}
      {!showEmpty && (
        <ul className={`divide-y divide-slate-100 md:hidden ${refreshing ? "opacity-60" : ""}`}>
          {showSkeleton &&
            Array.from({ length: 4 }, (_, r) => (
              <li key={`sk-${r}`} className="space-y-3 p-4">
                <div className="h-4 w-2/3 animate-pulse rounded bg-slate-100" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-slate-100" />
                <div className="h-3 w-3/4 animate-pulse rounded bg-slate-100" />
              </li>
            ))}

          {records.map((record, index) => (
            <li key={record.id} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-medium tabular-nums text-slate-400">#{startIndex + index + 1}</p>
                  <p className="mt-0.5 font-semibold text-slate-900">{record.description}</p>
                  <p className="mt-0.5 text-sm tabular-nums text-slate-500">
                    {formatDisplayDate(record.date)} · {record.time}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  <TypeBadge type={record.type} />
                  <p className="text-sm text-slate-500">
                    Qty <span className="text-base font-bold tabular-nums text-slate-900">{formatQty(record.qty)}</span>
                  </p>
                </div>
              </div>

              <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 rounded-lg bg-slate-50 p-3 text-sm">
                {[
                  ["Tech Name", record.techName],
                  ["Page No.", record.pageNo],
                  ["Gatepass No.", orDash(record.gatepassNo)],
                  ["Invoice No.", orDash(record.invoiceNo)],
                  ["Location", record.location],
                ].map(([label, value]) => (
                  <div key={label} className={label === "Location" ? "col-span-2" : ""}>
                    <dt className="text-xs text-slate-400">{label}</dt>
                    <dd className="truncate font-medium text-slate-700">{value}</dd>
                  </div>
                ))}
              </dl>

              {isAdmin && (
                <div className="mt-3 flex justify-end">
                  <ActionButtons record={record} onEdit={onEdit} onDelete={onDelete} size="size-9" />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
