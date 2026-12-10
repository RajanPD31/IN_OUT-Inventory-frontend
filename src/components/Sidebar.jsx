import { Box, Eye, ListChecks, LogIn, LogOut, ShieldCheck, X } from "lucide-react";

const navItem =
  "flex w-full items-center gap-3 rounded-lg px-4 py-3 text-[15px] font-medium transition outline-none focus-visible:ring-2 focus-visible:ring-brand-500";

export default function Sidebar({ open, onClose, isAdmin, onLogout, onAdminLogin }) {
  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-slate-900/50 lg:hidden" onClick={onClose} aria-hidden="true" />}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-navy-900 text-white transition-transform lg:static lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="relative flex flex-col items-center border-b border-white/10 px-6 pb-6 pt-7 text-center">
          <button
            type="button"
            onClick={onClose}
            className="absolute right-3 top-3 rounded p-1 text-slate-300 hover:bg-white/10 lg:hidden"
            aria-label="Close menu"
          >
            <X className="size-5" />
          </button>
          <Box className="size-12 text-brand-500" strokeWidth={1.5} />
          <p className="mt-2 text-xl font-semibold leading-tight">
            Material
            <br />
            Management
          </p>
        </div>

        <nav className="flex-1 space-y-1.5 p-4">
          <button type="button" className={`${navItem} bg-brand-600 text-white shadow`} aria-current="page" onClick={onClose}>
            <ListChecks className="size-5" />
            Material Register
          </button>

          {!isAdmin && (
            <button type="button" className={`${navItem} text-slate-200 hover:bg-white/10`} onClick={onAdminLogin}>
              <LogIn className="size-5" />
              Admin Login
            </button>
          )}

          <button type="button" className={`${navItem} text-slate-200 hover:bg-white/10`} onClick={onLogout}>
            <LogOut className="size-5" />
            {isAdmin ? "Logout" : "Exit"}
          </button>
        </nav>

        <div className="flex items-center gap-3 border-t border-white/10 px-6 py-5">
          {isAdmin ? (
            <ShieldCheck className="size-8 text-slate-300" strokeWidth={1.5} />
          ) : (
            <Eye className="size-8 text-slate-300" strokeWidth={1.5} />
          )}
          <div>
            <p className="font-semibold">{isAdmin ? "Admin" : "Viewer"}</p>
            <p className="text-xs text-slate-400">{isAdmin ? "Logged In" : "Read-only access"}</p>
          </div>
        </div>
      </aside>
    </>
  );
}
