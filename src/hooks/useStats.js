import { useEffect, useState } from "react";

import { getMaterialStats } from "../api/materials";
import { todayISO } from "../utils/format";

// Register-wide totals for the summary cards, from one /stats request.
export default function useStats(version) {
  const [result, setResult] = useState({ version: null, stats: null });

  useEffect(() => {
    let active = true;

    getMaterialStats(todayISO())
      .then((stats) => {
        if (active) setResult({ version, stats });
      })
      .catch(() => {
        if (active) setResult((previous) => ({ ...previous, version }));
      });

    return () => {
      active = false;
    };
  }, [version]);

  return { stats: result.stats, loading: result.version !== version };
}
