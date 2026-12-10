import { useCallback, useEffect, useState } from "react";
import axios from "axios";

import { listMaterials } from "../api/materials";
import { getErrorMessage } from "../api/client";

// Loads one page of the register for the given query. Loading is derived from
// whether the last finished request matches the current one.
export default function useMaterials(query) {
  const [reloadCount, setReloadCount] = useState(0);
  const requestKey = `${JSON.stringify(query)}#${reloadCount}`;

  const [result, setResult] = useState({ key: null, records: [], pagination: null, error: null });

  useEffect(() => {
    const controller = new AbortController();
    const params = JSON.parse(requestKey.slice(0, requestKey.lastIndexOf("#")));

    listMaterials(params, controller.signal)
      .then((response) =>
        setResult({ key: requestKey, records: response.data, pagination: response.pagination, error: null })
      )
      .catch((error) => {
        if (axios.isCancel(error)) return;
        setResult((previous) => ({
          ...previous,
          key: requestKey,
          error: getErrorMessage(error, "Could not load records"),
        }));
      });

    return () => controller.abort();
  }, [requestKey]);

  const reload = useCallback(() => setReloadCount((count) => count + 1), []);

  return {
    records: result.records,
    pagination: result.pagination,
    error: result.error,
    loading: result.key !== requestKey,
    reload,
  };
}
