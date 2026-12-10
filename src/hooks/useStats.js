import { useEffect, useState } from "react";

import { listMaterials } from "../api/materials";
import { todayISO } from "../utils/format";

// Register-wide totals for the summary cards. Each count is a limit=1 query,
// so only the pagination totals travel over the wire.
export default function useStats(version) {
  const [result, setResult] = useState({ version: null, stats: null });

  useEffect(() => {
    let active = true;
    const today = todayISO();
    const count = (params) => listMaterials({ ...params, limit: 1 }).then((r) => r.pagination.total);

    Promise.all([count({}), count({ type: "IN" }), count({ type: "OUT" }), count({ from: today, to: today })])
      .then(([total, inCount, outCount, todayCount]) => {
        if (active) setResult({ version, stats: { total, inCount, outCount, todayCount } });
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
