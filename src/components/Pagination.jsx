import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Rows3 } from "lucide-react";

// Page numbers with ellipses, e.g. 1 … 4 5 6 … 12
const pageList = (current, total) => {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total, current - 1, current, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const result = [];
  sorted.forEach((page, i) => {
    if (i > 0 && page - sorted[i - 1] > 1) result.push(`gap-${page}`);
    result.push(page);
  });
  return result;
};

// Every button has its own white, bordered box so it stands out from the
// background; disabled arrows stay visible but clearly greyed out.
const iconButton =
  "flex size-9 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 shadow-sm transition " +
  "hover:border-brand-500 hover:bg-brand-50 hover:text-brand-700 " +
  "focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-brand-100 " +
  "disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400 disabled:shadow-none";

export default function Pagination({ pagination, onPage }) {
  const { page, limit, total, totalPages } = pagination;
  const pages = Math.max(totalPages, 1);
  const from = total === 0 ? 0 : (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  // Where this page sits within the whole register, for the progress track.
  const offset = total ? ((from - 1) / total) * 100 : 0;
  const width = total ? ((to - from + 1) / total) * 100 : 0;

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-gradient-to-r from-slate-50 to-white px-4 py-3.5 md:flex-row md:items-center md:justify-between">
      <div className="flex items-center gap-3.5">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-brand-100">
          <Rows3 className="size-5" />
        </span>

        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[15px] text-slate-600">
            Showing
            <span className="rounded-md bg-brand-600 px-2 py-0.5 text-sm font-semibold tabular-nums text-white shadow-sm">
              {from}–{to}
            </span>
            of
            <span className="font-bold tabular-nums text-navy-900">{total}</span>
            record{total === 1 ? "" : "s"}
          </p>

          <div className="mt-2 flex items-center gap-2.5">
            <div className="relative h-1.5 w-40 overflow-hidden rounded-full bg-slate-200 sm:w-52" aria-hidden="true">
              <div
                className="absolute inset-y-0 rounded-full bg-gradient-to-r from-brand-600 to-sky-400 transition-all duration-300"
                style={{ left: `${offset}%`, width: `${width}%` }}
              />
            </div>
            <span className="text-xs font-medium text-slate-500">
              Page <b className="tabular-nums text-slate-700">{page}</b> of <b className="tabular-nums text-slate-700">{pages}</b>
            </span>
          </div>
        </div>
      </div>

      <nav className="flex flex-wrap items-center gap-1.5 self-start md:self-auto" aria-label="Pagination">
        <button type="button" className={iconButton} disabled={page <= 1} onClick={() => onPage(1)} aria-label="First page" title="First page">
          <ChevronsLeft className="size-4.5" />
        </button>
        <button type="button" className={iconButton} disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Previous page" title="Previous page">
          <ChevronLeft className="size-4.5" />
        </button>

        {pageList(page, pages).map((item) =>
          typeof item === "string" ? (
            <span key={item} className="flex w-6 justify-center text-slate-400">
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => onPage(item)}
              aria-current={item === page ? "page" : undefined}
              className={`h-9 min-w-9 rounded-lg border px-2.5 text-sm font-semibold tabular-nums transition focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-brand-100 ${
                item === page
                  ? "border-brand-600 bg-brand-600 text-white shadow-md shadow-brand-600/30"
                  : "border-slate-300 bg-white text-slate-700 shadow-sm hover:border-brand-500 hover:bg-brand-50 hover:text-brand-700"
              }`}
            >
              {item}
            </button>
          )
        )}

        <button type="button" className={iconButton} disabled={page >= pages} onClick={() => onPage(page + 1)} aria-label="Next page" title="Next page">
          <ChevronRight className="size-4.5" />
        </button>
        <button type="button" className={iconButton} disabled={page >= pages} onClick={() => onPage(pages)} aria-label="Last page" title="Last page">
          <ChevronsRight className="size-4.5" />
        </button>
      </nav>
    </div>
  );
}
