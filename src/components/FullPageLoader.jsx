import { useEffect, useState } from "react";
import { Box, Loader2 } from "lucide-react";

// Shown while the app checks the admin session on first load. If that takes
// a while (the free backend waking up), explain the wait instead of leaving
// a bare spinner.
export default function FullPageLoader() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const waking = seconds >= 4;

  return (
    <div className="flex h-full flex-col items-center justify-center gap-5 bg-slate-100 px-6 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-white text-brand-600 shadow-sm ring-1 ring-slate-200">
        <Box className="size-8" strokeWidth={1.6} />
      </span>

      <div className="flex items-center gap-2.5 text-slate-700">
        <Loader2 className="size-5 animate-spin text-brand-600" aria-hidden="true" />
        <span className="font-medium" role="status">
          {waking ? "Waking up the server…" : "Loading Material Management…"}
        </span>
      </div>

      {waking && (
        <div className="max-w-sm space-y-3">
          <p className="text-sm text-slate-500">
            The server sleeps when nobody has used it for a while. The first visit can take up to a minute; after that
            it is fast.
          </p>
          <div className="mx-auto h-1.5 w-56 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-brand-600 transition-all duration-1000 ease-linear"
              style={{ width: `${Math.min(95, (seconds / 60) * 100)}%` }}
            />
          </div>
          <p className="text-xs tabular-nums text-slate-400">{seconds}s</p>
        </div>
      )}
    </div>
  );
}
