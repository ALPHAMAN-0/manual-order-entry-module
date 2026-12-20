import { useCallback, useEffect, useState } from "react";
import type { PageMeta } from "@/lib/types";
import { apiGet, errorMessage } from "./api";

interface Settled<T> {
  requestKey: string;
  data: T | null;
  meta: PageMeta | null;
  error: string | null;
}

export function useApi<T>(path: string | null, delay = 0) {
  const [version, setVersion] = useState(0);
  const [settled, setSettled] = useState<Settled<T> | null>(null);
  const requestKey = `${version}:${path}`;

  useEffect(() => {
    if (path === null) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      apiGet<T>(path, controller.signal)
        .then(({ data, meta }) => {
          if (controller.signal.aborted) return;
          setSettled({ requestKey, data, meta: meta ?? null, error: null });
        })
        .catch((error: unknown) => {
          if (controller.signal.aborted) return;
          setSettled((previous) => ({
            requestKey,
            data: previous?.data ?? null,
            meta: previous?.meta ?? null,
            error: errorMessage(error),
          }));
        });
    }, delay);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [path, requestKey, delay]);

  const isLoading = path !== null && settled?.requestKey !== requestKey;
  return {
    data: settled?.data ?? null,
    meta: settled?.meta ?? null,
    error: isLoading ? null : (settled?.error ?? null),
    isLoading,
    reload: useCallback(() => setVersion((current) => current + 1), []),
  };
}
