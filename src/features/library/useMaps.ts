import { useEffect, useState } from "react";
import { api } from "@/components/shared";
import type { MapSummary } from "@/lib/types";
import { filterParams, type Filters } from "./filters";

interface Results {
  query: string;
  maps: MapSummary[];
  loading: boolean;
  error: string;
}

function initial(query: string): Results {
  return { query, maps: [], loading: true, error: "" };
}

export function useMaps(filters: Filters) {
  const query = filterParams(filters).toString();
  const [state, setState] = useState(() => initial(query));
  const [attempt, setAttempt] = useState(0);
  const wait = filters.search.trim() ? 250 : 0;

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    setState(initial(query));
    const timer = window.setTimeout(async () => {
      try {
        const { maps } = await api<{ maps: MapSummary[] }>(`/api/maps?${query}`, { signal });
        if (!signal.aborted) setState({ query, maps, loading: false, error: "" });
      } catch (reason) {
        if (!signal.aborted) setState({
          query, maps: [], loading: false,
          error: reason instanceof Error ? reason.message : "Unable to load maps.",
        });
      }
    }, wait);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, wait, attempt]);

  // Never display private workspace results under the public discovery tab.
  return { ...(state.query === query ? state : initial(query)), retry: () => setAttempt(n => n + 1) };
}
