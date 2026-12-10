import { useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  FileSpreadsheet,
  Inbox,
  Lock,
  Minus,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";

import { formatDisplayDate, formatQty, orDash } from "../utils/format";

// Spreadsheet-style register: title strip, formula bar, lettered columns,
// numbered rows, a frozen Date column, a selectable cell cursor and an
// Excel-like footer with sheet tabs, status bar and zoom. One page of rows
// is shown at a time; paging is handled by the parent.

const COLUMNS = [
  { key: "date", label: "Date", sortKey: "date", width: 118, text: (r) => formatDisplayDate(r.date), frozen: true },
  { key: "time", label: "Time", width: 84, text: (r) => r.time, className: "tabular-nums" },
  { key: "description", label: "Description", sortKey: "description", width: 260, text: (r) => r.description },
  { key: "qty", label: "Qty", sortKey: "qty", width: 92, text: (r) => formatQty(r.qty), className: "text-right tabular-nums font-medium" },
  { key: "type", label: "IN/OUT", sortKey: "type", width: 96, text: (r) => r.type, className: "text-center" },
  { key: "techName", label: "Tech Name", sortKey: "techName", width: 160, text: (r) => r.techName },
  { key: "pageNo", label: "Page No.", sortKey: "pageNo", width: 96, text: (r) => r.pageNo, className: "tabular-nums" },
  { key: "gatepassNo", label: "Gatepass No.", width: 128, text: (r) => orDash(r.gatepassNo) },
  { key: "invoiceNo", label: "Invoice No.", width: 124, text: (r) => orDash(r.invoiceNo) },
  { key: "location", label: "Location", sortKey: "location", width: 190, text: (r) => r.location },
];

const GUTTER = 52; // row-number column width (px)
const ZOOM_STEPS = [70, 80, 90, 100, 110, 125, 150];

const letter = (index) => String.fromCharCode(65 + index);

const SHEET_TABS = [
  ["ALL", "All Records", "bg-brand-500"],
  ["IN", "IN Register", "bg-emerald-500"],
  ["OUT", "OUT Register", "bg-red-500"],
];

function TypeBadge({ type }) {
  const styles = type === "IN" ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : "bg-red-50 text-red-600 ring-red-200";
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ${styles}`}>
      <span className={`size-1.5 rounded-full ${type === "IN" ? "bg-emerald-500" : "bg-red-500"}`} />
      {type}
    </span>
  );
}

function SortIcon({ active, order }) {
  if (!active) return <ChevronsUpDown className="size-3.5 text-white/50 opacity-0 transition group-hover/th:opacity-100" />;
  return order === "asc" ? <ArrowUp className="size-3.5 text-excel-100" /> : <ArrowDown className="size-3.5 text-excel-100" />;
}

const sumQty = (records, type) => records.filter((r) => r.type === type).reduce((total, r) => total + r.qty, 0);

export default function SpreadsheetGrid({
  records,
  loading,
  error,
  isAdmin,
  startIndex,
  total,
  sort,
  onSort,
  onEdit,
  onDelete,
  onAdd,
  onRetry,
  hasFilters,
  activeType,
  onSelectType,
}) {
  const gridRef = useRef(null);
  const [cursor, setCursor] = useState(null); // { row, col }
  const [zoom, setZoom] = useState(100);

  const active = cursor && cursor.row < records.length ? cursor : null;
  const activeRecord = active ? records[active.row] : null;
  const activeColumn = active ? COLUMNS[active.col] : null;

  const showSkeleton = loading && records.length === 0;
  const showEmpty = !loading && records.length === 0;
  const columnCount = COLUMNS.length + 1 + (isAdmin ? 1 : 0);

  const scale = zoom / 100;

  const select = (row, col) => {
    setCursor({ row, col });
    requestAnimationFrame(() => {
      gridRef.current?.querySelector(`[data-cell="${row}-${col}"]`)?.scrollIntoView({ block: "nearest", inline: "nearest" });
    });
  };

  const handleKeyDown = (event) => {
    if (records.length === 0) return;
    const { row, col } = active ?? { row: 0, col: 0 };
    const lastRow = records.length - 1;
    const lastCol = COLUMNS.length - 1;

    const moves = {
      ArrowUp: [Math.max(row - 1, 0), col],
      ArrowDown: [Math.min(row + 1, lastRow), col],
      ArrowLeft: [row, Math.max(col - 1, 0)],
      ArrowRight: [row, Math.min(col + 1, lastCol)],
      Home: [row, 0],
      End: [row, lastCol],
      Tab: event.shiftKey ? [row, Math.max(col - 1, 0)] : [row, Math.min(col + 1, lastCol)],
    };

    if (event.key in moves && !(event.key === "Tab" && !active)) {
      event.preventDefault();
      select(...(active ? moves[event.key] : [0, 0]));
      return;
    }

    if (!active) return;

    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "c") {
      event.preventDefault();
      navigator.clipboard?.writeText(String(activeColumn.text(activeRecord))).then(
        () => toast.success(`Copied ${letter(active.col)}${startIndex + active.row + 1}`, { id: "copy" }),
        () => toast.error("Could not copy to clipboard")
      );
    } else if (event.key === "Enter" && isAdmin) {
      event.preventDefault();
      onEdit(activeRecord);
    } else if (event.key === "Delete" && isAdmin) {
      event.preventDefault();
      onDelete(activeRecord);
    } else if (event.key === "Escape") {
      setCursor(null);
    }
  };

  const zoomIndex = ZOOM_STEPS.indexOf(zoom);
  const qtyIn = sumQty(records, "IN");
  const qtyOut = sumQty(records, "OUT");
  const sheetName = SHEET_TABS.find(([type]) => type === activeType)?.[1] ?? "All Records";

  const cellBase = "h-10 border-b border-r border-slate-200 px-3 whitespace-nowrap overflow-hidden text-ellipsis";
  const rowBg = (index, isActiveRow) =>
    isActiveRow ? "bg-excel-50" : index % 2 ? "bg-slate-50 group-hover:bg-excel-50/70" : "bg-white group-hover:bg-excel-50/70";

  return (
    <div className="overflow-hidden rounded-xl border border-slate-300 bg-white shadow-md">
      {/* Title strip */}
      <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-excel-700 to-excel-600 px-4 py-2 text-white">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex size-7 shrink-0 items-center justify-center rounded bg-white/15">
            <FileSpreadsheet className="size-4.5" />
          </span>
          <p className="truncate text-sm font-semibold">
            Material_Register.xlsx <span className="font-normal text-white/70">— {sheetName}</span>
          </p>
        </div>
        <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-medium">
          {isAdmin ? (
            <>
              <Pencil className="size-3" /> Editing
            </>
          ) : (
            <>
              <Lock className="size-3" /> Read-only
            </>
          )}
        </span>
      </div>

      {/* Formula bar */}
      <div className="flex items-stretch border-b border-slate-300 bg-slate-50 text-sm">
        <div className="flex w-24 shrink-0 items-center justify-center border-r border-slate-300 bg-white font-mono font-semibold text-slate-700">
          {active ? `${letter(active.col)}${startIndex + active.row + 1}` : "—"}
        </div>
        <div className="flex items-center border-r border-slate-300 px-3 font-serif text-base font-semibold italic text-excel-600">fx</div>
        <div className="min-w-0 flex-1 truncate bg-white px-3 py-2 text-slate-800" title={active ? String(activeColumn.text(activeRecord)) : undefined}>
          {active ? (
            <>
              <span className="mr-2 text-xs font-semibold uppercase tracking-wide text-slate-400">{activeColumn.label}</span>
              {String(activeColumn.text(activeRecord))}
            </>
          ) : (
            <span className="text-slate-400">
              Select a cell to see its full value · arrow keys to move{isAdmin ? " · Enter to edit · Delete to remove" : ""} · Ctrl+C to copy
            </span>
          )}
        </div>
      </div>

      {/* Sheet */}
      <div
        ref={gridRef}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        className="relative overflow-x-auto bg-white outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-excel-100"
        aria-label="Material register spreadsheet"
        role="grid"
        aria-rowcount={records.length}
      >
        {loading && records.length > 0 && <div className="sticky left-0 top-0 z-40 h-0.5 w-full animate-pulse bg-excel-600" aria-hidden="true" />}

        <table className="w-max min-w-full border-separate border-spacing-0 text-[14px] text-slate-700" style={{ zoom: scale }}>
          <colgroup>
            <col style={{ width: GUTTER }} />
            {COLUMNS.map((c) => (
              <col key={c.key} style={{ width: c.width }} />
            ))}
            {isAdmin && <col style={{ width: 96 }} />}
          </colgroup>

          <thead>
            {/* Column letters */}
            <tr>
              <th className="sticky left-0 top-0 z-30 h-7 border-b border-r border-slate-300 bg-slate-200" aria-hidden="true">
                <svg viewBox="0 0 10 10" className="ml-auto mr-1 mt-auto size-2.5 fill-slate-400">
                  <path d="M10 0V10H0Z" />
                </svg>
              </th>
              {COLUMNS.map((c, i) => (
                <th
                  key={c.key}
                  aria-hidden="true"
                  className={`sticky top-0 h-7 border-b border-r border-slate-300 text-center text-xs font-medium ${
                    c.frozen ? "left-[52px] z-30" : "z-20"
                  } ${active?.col === i ? "border-b-2 border-b-excel-600 bg-excel-100 font-semibold text-excel-800" : "bg-slate-100 text-slate-500"}`}
                >
                  {letter(i)}
                </th>
              ))}
              {isAdmin && <th className="sticky right-0 top-0 z-30 h-7 border-b border-l border-slate-300 bg-slate-100" aria-hidden="true" />}
            </tr>

            {/* Field names */}
            <tr>
              <th className="sticky left-0 top-7 z-30 h-10 border-b-2 border-r border-b-excel-700 border-r-slate-300 bg-slate-100 text-center text-xs font-semibold text-slate-500">
                #
              </th>
              {COLUMNS.map((c) => (
                <th
                  key={c.key}
                  scope="col"
                  className={`group/th sticky top-7 h-10 border-b-2 border-r border-b-excel-700 border-r-navy-700 bg-navy-900 px-3 font-semibold text-white ${
                    c.frozen ? "left-[52px] z-30" : "z-20"
                  } ${c.className?.includes("text-right") ? "text-right" : c.className?.includes("text-center") ? "text-center" : "text-left"}`}
                >
                  {c.sortKey ? (
                    <button type="button" onClick={() => onSort(c.sortKey)} className="inline-flex items-center gap-1.5 hover:text-excel-100">
                      {c.label}
                      <SortIcon active={sort.sortBy === c.sortKey} order={sort.order} />
                    </button>
                  ) : (
                    c.label
                  )}
                </th>
              ))}
              {isAdmin && (
                <th scope="col" className="sticky right-0 top-7 z-30 h-10 border-b-2 border-l border-b-excel-700 border-l-navy-700 bg-navy-900 px-3 text-center font-semibold text-white">
                  Actions
                </th>
              )}
            </tr>
          </thead>

          <tbody>
            {showSkeleton &&
              Array.from({ length: 10 }, (_, r) => (
                <tr key={`sk-${r}`}>
                  <td className={`${cellBase} sticky left-0 bg-slate-100 text-center text-xs text-slate-400`}>{r + 1}</td>
                  {Array.from({ length: columnCount - 1 }, (_, c) => (
                    <td key={c} className={`${cellBase} ${r % 2 ? "bg-slate-50" : "bg-white"}`}>
                      <div className="h-3.5 animate-pulse rounded bg-slate-200" style={{ width: `${45 + ((r * 7 + c * 13) % 45)}%` }} />
                    </td>
                  ))}
                </tr>
              ))}

            {showEmpty && (
              <tr>
                <td colSpan={columnCount} className="h-64 text-center">
                  {error ? (
                    <div>
                      <p className="font-medium text-red-600">{error}</p>
                      <button type="button" onClick={onRetry} className="btn-secondary mt-4 h-9 text-sm">
                        <RefreshCw className="size-4" /> Try again
                      </button>
                    </div>
                  ) : (
                    <div className="text-slate-500">
                      <Inbox className="mx-auto mb-2 size-10 text-slate-300" />
                      {hasFilters ? "No records match your search or filters." : "This sheet is empty."}
                    </div>
                  )}
                </td>
              </tr>
            )}

            {records.map((record, r) => {
              const isActiveRow = active?.row === r;
              return (
                <tr key={record.id} className={`group transition-opacity ${loading ? "opacity-60" : ""}`} onDoubleClick={() => isAdmin && onEdit(record)}>
                  <td
                    className={`${cellBase} sticky left-0 z-10 px-0 text-center text-xs tabular-nums ${
                      isActiveRow ? "border-r-2 border-r-excel-600 bg-excel-100 font-semibold text-excel-800" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {startIndex + r + 1}
                  </td>

                  {COLUMNS.map((c, col) => {
                    const isActive = isActiveRow && active.col === col;
                    return (
                      <td
                        key={c.key}
                        data-cell={`${r}-${col}`}
                        role="gridcell"
                        aria-selected={isActive}
                        onClick={() => select(r, col)}
                        title={c.key === "description" || c.key === "location" ? c.text(record) : undefined}
                        className={`${cellBase} cursor-cell select-none ${c.className ?? ""} ${rowBg(r, isActiveRow)} ${
                          c.frozen ? "sticky left-[52px] z-10 border-r-slate-300 font-medium text-slate-800" : ""
                        } ${isActive ? "relative z-[5] shadow-[inset_0_0_0_2px_var(--color-excel-600)]" : ""}`}
                        style={{ maxWidth: c.width }}
                      >
                        {c.key === "type" ? <TypeBadge type={record.type} /> : c.text(record)}
                        {isActive && <span className="absolute bottom-0 right-0 size-1.5 translate-x-px translate-y-px bg-excel-600 ring-1 ring-white" aria-hidden="true" />}
                      </td>
                    );
                  })}

                  {isAdmin && (
                    <td className={`${cellBase} sticky right-0 z-10 border-l border-l-slate-300 px-2 ${rowBg(r, isActiveRow)}`}>
                      <div className="flex justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onEdit(record)}
                          className="flex size-7 items-center justify-center rounded-md bg-brand-600 text-white shadow-sm hover:bg-brand-700"
                          aria-label={`Edit ${record.description}`}
                          title="Edit (Enter)"
                        >
                          <Pencil className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(record)}
                          className="flex size-7 items-center justify-center rounded-md bg-red-600 text-white shadow-sm hover:bg-red-700"
                          aria-label={`Delete ${record.description}`}
                          title="Delete (Del)"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              );
            })}

          </tbody>
        </table>
      </div>

      {/* Sheet tabs bar */}
      <div className="flex items-stretch border-t border-slate-300 bg-slate-100">
        <div className="hidden items-center gap-0.5 border-r border-slate-300 px-2 text-slate-400 sm:flex" aria-hidden="true">
          <ChevronLeft className="size-4" />
          <ChevronRight className="size-4" />
        </div>

        <div className="flex min-w-0 flex-1 items-end gap-px overflow-x-auto pl-1" role="tablist" aria-label="Register sheets">
          {SHEET_TABS.map(([type, label, dot]) => {
            const selected = activeType === type;
            return (
              <button
                key={type}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => onSelectType(type)}
                className={`relative -mt-px flex items-center gap-2 whitespace-nowrap px-4 py-2 text-sm transition ${
                  selected
                    ? "border-x border-slate-300 bg-white font-semibold text-excel-700 after:absolute after:inset-x-3 after:bottom-0 after:h-[3px] after:rounded-t after:bg-excel-600"
                    : "text-slate-600 hover:bg-slate-200 hover:text-slate-800"
                }`}
              >
                <span className={`size-2 rounded-full ${dot}`} />
                {label}
              </button>
            );
          })}
          {isAdmin && (
            <button
              type="button"
              onClick={onAdd}
              className="ml-1 flex size-8 items-center justify-center self-center rounded-full text-slate-500 hover:bg-slate-200 hover:text-excel-700"
              title="Add new record"
              aria-label="Add new record"
            >
              <Plus className="size-4.5" />
            </button>
          )}
        </div>
      </div>

      {/* Status bar */}
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 bg-excel-700 px-4 py-1.5 text-xs text-white/90">
        <div className="flex items-center gap-2 font-medium">
          <span className={`size-2 rounded-full ${loading ? "animate-pulse bg-amber-300" : error ? "bg-red-300" : "bg-emerald-300"}`} />
          {loading ? "Calculating…" : error ? "Error" : "Ready"}
          {typeof total === "number" && <span className="ml-2 font-normal text-white/70">{total} records in sheet</span>}
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <span>
            Count: <b className="tabular-nums">{records.length}</b>
          </span>
          <span>
            Sum IN: <b className="tabular-nums">{formatQty(qtyIn)}</b>
          </span>
          <span>
            Sum OUT: <b className="tabular-nums">{formatQty(qtyOut)}</b>
          </span>

          <div className="flex items-center gap-1.5 border-l border-white/20 pl-4">
            <button
              type="button"
              onClick={() => setZoom(ZOOM_STEPS[Math.max(zoomIndex - 1, 0)])}
              disabled={zoomIndex === 0}
              className="rounded p-0.5 hover:bg-white/15 disabled:opacity-40"
              aria-label="Zoom out"
            >
              <Minus className="size-3.5" />
            </button>
            <input
              type="range"
              min={0}
              max={ZOOM_STEPS.length - 1}
              step={1}
              value={zoomIndex}
              onChange={(e) => setZoom(ZOOM_STEPS[Number(e.target.value)])}
              className="h-1 w-20 cursor-pointer accent-white"
              aria-label="Zoom"
            />
            <button
              type="button"
              onClick={() => setZoom(ZOOM_STEPS[Math.min(zoomIndex + 1, ZOOM_STEPS.length - 1)])}
              disabled={zoomIndex === ZOOM_STEPS.length - 1}
              className="rounded p-0.5 hover:bg-white/15 disabled:opacity-40"
              aria-label="Zoom in"
            >
              <Plus className="size-3.5" />
            </button>
            <button type="button" onClick={() => setZoom(100)} className="w-10 text-right tabular-nums hover:underline" title="Reset to 100%">
              {zoom}%
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
