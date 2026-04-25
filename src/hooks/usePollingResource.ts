import { useCallback, useEffect, useState } from "react";

export const usePollingResource = <T,>(loader: () => Promise<T>, intervalMs = 30000) => {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const response = await loader();
      setData(response);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load data");
    } finally {
      setLoading(false);
    }
  }, [loader]);

  useEffect(() => {
    void load();
    const id = window.setInterval(() => {
      void load();
    }, intervalMs);

    return () => window.clearInterval(id);
  }, [intervalMs, load]);

  return { data, loading, error, reload: load };
};
