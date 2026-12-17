import { ArrowDownToLine, ArrowUpFromLine, Eye, LayoutDashboard, Menu, ShieldCheck } from "lucide-react";

import HeaderClock from "./HeaderClock";

export default function Header({ onMenu, isAdmin }) {
  return (
    <header className="flex items-center justify-between gap-4 px-5 pb-5 pt-6 sm:px-8">
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        <button
          type="button"
          onClick={onMenu}
          className="-ml-1 rounded-lg p-1.5 text-slate-600 hover:bg-slate-200 lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="size-6" />
        </button>

        {/* Icon tile */}
        <div className="relative hidden size-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 via-brand-600 to-navy-800 text-white shadow-lg shadow-brand-600/25 sm:flex">
          <LayoutDashboard className="size-7" />
          <span className="absolute -bottom-1 -right-1 flex size-5 items-center justify-center rounded-full bg-emerald-500 ring-2 ring-slate-100">
            <span className="size-1.5 rounded-full bg-white" />
          </span>
        </div>

        <div className="min-w-0">
          <h1 className="bg-gradient-to-r from-navy-900 via-navy-800 to-brand-600 bg-clip-text text-2xl font-extrabold tracking-tight text-transparent sm:text-[28px]">
            Material Management Dashboard
          </h1>

          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center overflow-hidden rounded-full bg-white text-sm font-semibold shadow-sm ring-1 ring-slate-200">
              <span className="flex items-center gap-1 bg-emerald-50 py-1 pl-2.5 pr-2 text-emerald-700">
                <ArrowDownToLine className="size-3.5" />
                IN
              </span>
              <span className="text-slate-300">/</span>
              <span className="flex items-center gap-1 bg-red-50 py-1 pl-2 pr-2.5 text-red-600">
                <ArrowUpFromLine className="size-3.5" />
                OUT
              </span>
            </span>
            <span className="text-[15px] font-medium text-slate-600">Material Register</span>

            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${
                isAdmin ? "bg-brand-50 text-brand-700 ring-brand-100" : "bg-amber-50 text-amber-800 ring-amber-200"
              }`}
            >
              {isAdmin ? <ShieldCheck className="size-3.5" /> : <Eye className="size-3.5" />}
              {isAdmin ? "Admin access" : "View only"}
            </span>
          </div>
        </div>
      </div>

      <HeaderClock />
    </header>
  );
}
