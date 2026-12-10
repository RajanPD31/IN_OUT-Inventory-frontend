import { Box } from "lucide-react";

// Shared frame for the login screens: brand panel on the left, content right.
export default function AuthLayout({ children }) {
  return (
    <div className="flex min-h-full">
      <aside className="relative hidden w-[42%] max-w-xl flex-col justify-between overflow-hidden bg-navy-900 p-12 text-white lg:flex">
        <div className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-navy-800/70" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 size-96 rounded-full bg-navy-950/60" />

        <div className="relative flex items-center gap-3">
          <Box className="size-10 text-brand-500" strokeWidth={1.6} />
          <span className="text-xl font-semibold leading-tight">
            Material
            <br />
            Management
          </span>
        </div>

        <div className="relative">
          <h1 className="text-4xl font-bold leading-tight">Material IN / OUT Register</h1>
          <p className="mt-4 max-w-sm text-lg text-slate-300">
            One place to record and track every material that enters or leaves your stores.
          </p>
        </div>

        <p className="relative text-sm text-slate-400">© {new Date().getFullYear()} Material Management</p>
      </aside>

      <main className="flex flex-1 items-center justify-center bg-slate-100 px-5 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <Box className="size-9 text-brand-600" strokeWidth={1.6} />
            <span className="text-lg font-semibold text-navy-900">Material Management</span>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
