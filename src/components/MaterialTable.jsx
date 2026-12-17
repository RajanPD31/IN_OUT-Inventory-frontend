import {
  ArrowDown,
  ArrowDownLeft,
  ArrowUp,
  ArrowUpRight,
  ChevronsUpDown,
  Clock,
  FileText,
  Inbox,
  MapPin,
  Pencil,
  RefreshCw,
  Ticket,
  Trash2,
} from "lucide-react";

import { formatDisplayDate, formatQty } from "../utils/format";

// Modern register table: a clean data table on desktop and a card list on
// phones. Paging, filtering and sorting state live in the parent.

const TABS = [
  ["ALL", "All records", "total"],
  ["IN", "Material IN", "inCount"],
  ["OUT", "Material OUT", "outCount"],
];

const COLUMNS = [
  { key: "index", label: "#", className: "w-12 pl-5" },
  { key: "date", label: "Date & Time", sortKey: "date" },
  { key: "description", label: "Description", sortKey: "description" },
  { key: "qty", label: "Qty", sortKey: "qty", className: "text-right" },
  { key: "type", label: "Type", sortKey: "type" },
  { key: "techName", label: "Tech Name", sortKey: "techName" },
  { key: "pageNo", label: "Page No.", sortKey: "pageNo" },
  { key: "refs", label: "Gatepass / Invoice" },
  { key: "location", label: "Location", sortKey: "location" },
];

const AVATAR_COLORS = [
  "bg-sky-100 text-sky-700",
  "bg-violet-100 text-violet-700",
  "bg-amber-100 text-amber-800",
  "bg-teal-100 text-teal-700",
  "bg-rose-100 text-rose-700",
  "bg-indigo-100 text-indigo-700",
];

const initials = (name = "") =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "?";

const avatarColor = (name = "") => AVATAR_COLORS[[...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % AVATAR_COLORS.length];

const Muted = () => <span className="text-slate-300">—</span>;

function TypeBadge({ type }) {
  const isIn = type === "IN";
  const Icon = isIn ? ArrowDownLeft : ArrowUpRight;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
        isIn ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20" : "bg-rose-50 text-rose-700 ring-rose-600/20"
      }`}
    >
      <Icon className="size-3.5" strokeWidth={2.5} />
      {type}
    </span>
  );
}

function Qty({ record, className = "" }) {
  const isIn = record.type === "IN";
  return (
    <span className={`font-semibold tabular-nums ${isIn ? "text-emerald-700" : "text-rose-700"} ${className}`}>
      {isIn ? "+" : "−"}
      {formatQty(record.qty)}
    </span>
  );
}

function TechName({ name }) {
  return (
    <span className="flex items-center gap-2.5">
      <span className={`flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${avatarColor(name)}`}>
        {initials(name)}
      </span>
      <span className="truncate font-medium text-slate-700">{name}</span>
    </span>
  );
}

function SortHeader({ column, sort, onSort }) {
  if (!column.sortKey) return column.label;
  const active = sort.sortBy === column.sortKey;
  const Icon = !active ? ChevronsUpDown : sort.order === "asc" ? ArrowUp : ArrowDown;
  return (
    <button
      type="button"
      onClick={() => onSort(column.sortKey)}
      className={`group inline-flex items-center gap-1 uppercase tracking-wide transition hover:text-slate-900 ${
        active ? "text-slate-900" : ""
      } ${column.className?.includes("text-right") ? "flex-row-reverse" : ""}`}
    >
      {column.label}
      <Icon className={`size-3.5 ${active ? "text-brand-600" : "text-slate-300 group-hover:text-slate-500"}`} />
    </button>
  );
}

function RowActions({ record, onEdit, onDelete, compact = false }) {
  const base = "flex items-center justify-center gap-1.5 rounded-lg text-sm font-medium transition";
  return (
    <div className="flex items-center justify-end gap-1">
      <button
        type="button"
        onClick={() => onEdit(record)}
        className={`${base} ${compact ? "size-8" : "h-9 px-3"} text-slate-500 hover:bg-brand-50 hover:text-brand-700`}
        aria-label={`Edit ${record.description}`}
        title="Edit"
      >
        <Pencil className="size-4" />
        {!compact && "Edit"}
      </button>
      <button
        type="button"
        onClick={() => onDelete(record)}
        className={`${base} ${compact ? "size-8" : "h-9 px-3"} text-slate-500 hover:bg-rose-50 hover:text-rose-700`}
        aria-label={`Delete ${record.description}`}
        title="Delete"
      >
        <Trash2 className="size-4" />
        {!compact && "Delete"}
      </button>
    </div>
  );
}

function EmptyState({ error, hasFilters, onRetry }) {
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <span className={`flex size-14 items-center justify-center rounded-2xl ${error ? "bg-rose-50" : "bg-slate-100"}`}>
        <Inbox className={`size-7 ${error ? "text-rose-400" : "text-slate-400"}`} />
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

export default function MaterialTable({
  records,
  loading,
  error,
  isAdmin,
  startIndex,
  sort,
  onSort,
  onEdit,
  onDelete,
  onRetry,
  hasFilters,
  activeType,
  onSelectType,
  stats,
}) {
  const showSkeleton = loading && records.length === 0;
  const showEmpty = !loading && records.length === 0;
  const refreshing = loading && records.length > 0;

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      {/* Type tabs */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-slate-200 px-3 sm:px-4" role="tablist" aria-label="Filter by type">
        {TABS.map(([type, label, statKey]) => {
          const selected = activeType === type;
          const count = stats?.[statKey];
          return (
            <button
              key={type}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => onSelectType(type)}
              className={`relative flex shrink-0 items-center gap-2 px-3 py-3.5 text-sm font-semibold transition ${
                selected ? "text-brand-700" : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {label}
              {typeof count === "number" && (
                <span
                  className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${
                    selected ? "bg-brand-50 text-brand-700" : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {count}
                </span>
              )}
              {selected && <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-brand-600" />}
            </button>
          );
        })}
        {refreshing && <RefreshCw className="ml-auto size-4 shrink-0 animate-spin text-slate-400" aria-label="Refreshing" />}
      </div>

      {showEmpty && <EmptyState error={error} hasFilters={hasFilters} onRetry={onRetry} />}

      {/* Desktop table */}
      {!showEmpty && (
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[1080px] text-left text-sm">
            <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                {COLUMNS.map((column) => (
                  <th key={column.key} scope="col" className={`whitespace-nowrap px-4 py-3 ${column.className ?? ""}`}>
                    <SortHeader column={column} sort={sort} onSort={onSort} />
                  </th>
                ))}
                {isAdmin && (
                  <th scope="col" className="px-4 py-3 pr-5 text-right">
                    Actions
                  </th>
                )}
              </tr>
            </thead>

            <tbody className={`divide-y divide-slate-100 transition-opacity ${refreshing ? "opacity-60" : ""}`}>
              {showSkeleton &&
                Array.from({ length: 6 }, (_, r) => (
                  <tr key={`sk-${r}`}>
                    {Array.from({ length: COLUMNS.length + (isAdmin ? 1 : 0) }, (_, c) => (
                      <td key={c} className="px-4 py-4">
                        <div className="h-4 animate-pulse rounded bg-slate-100" style={{ width: `${40 + ((r * 5 + c * 11) % 50)}%` }} />
                      </td>
                    ))}
                  </tr>
                ))}

              {records.map((record, index) => (
                <tr key={record.id} className="group transition-colors hover:bg-slate-50/80">
                  <td className="py-3.5 pl-5 pr-4 text-xs tabular-nums text-slate-400">{startIndex + index + 1}</td>
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <p className="font-medium text-slate-800">{formatDisplayDate(record.date)}</p>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                      <Clock className="size-3" />
                      {record.time}
                    </p>
                  </td>
                  <td className="max-w-[16rem] px-4 py-3.5">
                    <p className="truncate font-semibold text-slate-900" title={record.description}>
                      {record.description}
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-right">
                    <Qty record={record} />
                  </td>
                  <td className="px-4 py-3.5">
                    <TypeBadge type={record.type} />
                  </td>
                  <td className="max-w-[12rem] px-4 py-3.5">
                    <TechName name={record.techName} />
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="rounded-md bg-slate-100 px-2 py-1 font-mono text-xs font-medium text-slate-700">{record.pageNo}</span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs">
                    <p className="flex items-center gap-1.5 text-slate-600">
                      <Ticket className="size-3.5 text-slate-400" />
                      {record.gatepassNo || <Muted />}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-slate-600">
                      <FileText className="size-3.5 text-slate-400" />
                      {record.invoiceNo || <Muted />}
                    </p>
                  </td>
                  <td className="max-w-[12rem] px-4 py-3.5">
                    <span className="flex items-center gap-1.5 text-slate-600" title={record.location}>
                      <MapPin className="size-4 shrink-0 text-slate-400" />
                      <span className="truncate">{record.location}</span>
                    </span>
                  </td>
                  {isAdmin && (
                    <td className="px-4 py-3.5 pr-5">
                      <RowActions record={record} onEdit={onEdit} onDelete={onDelete} compact />
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Phone cards */}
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
                  <p className="text-xs tabular-nums text-slate-400">#{startIndex + index + 1}</p>
                  <p className="mt-0.5 font-semibold text-slate-900">{record.description}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                    {formatDisplayDate(record.date)}
                    <span className="text-slate-300">•</span>
                    <Clock className="size-3" />
                    {record.time}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  <TypeBadge type={record.type} />
                  <Qty record={record} className="text-lg" />
                </div>
              </div>

              <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 rounded-lg bg-slate-50 p-3 text-xs">
                <div className="col-span-2">
                  <dt className="sr-only">Tech name</dt>
                  <dd>
                    <TechName name={record.techName} />
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400">Page No.</dt>
                  <dd className="font-medium text-slate-700">{record.pageNo}</dd>
                </div>
                <div>
                  <dt className="text-slate-400">Location</dt>
                  <dd className="truncate font-medium text-slate-700">{record.location}</dd>
                </div>
                <div>
                  <dt className="text-slate-400">Gatepass No.</dt>
                  <dd className="font-medium text-slate-700">{record.gatepassNo || <Muted />}</dd>
                </div>
                <div>
                  <dt className="text-slate-400">Invoice No.</dt>
                  <dd className="font-medium text-slate-700">{record.invoiceNo || <Muted />}</dd>
                </div>
              </dl>

              {isAdmin && (
                <div className="mt-2 border-t border-slate-100 pt-2">
                  <RowActions record={record} onEdit={onEdit} onDelete={onDelete} />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
