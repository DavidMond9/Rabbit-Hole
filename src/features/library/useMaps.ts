import { useEffect, useState } from "react";
import { api } from "@/components/shared";
import type { MapSummary } from "@/lib/types";
import { filterParams, type Filters } from "./filters";
import { mergePage, pageUrl } from "./paging";

interface Page {
  maps: MapSummary[];
  hasMore: boolean;
}
interface Results extends Page {
  query: string;
  offset: number;
  loading: boolean;
  error: string;
}

function initial(query: string): Results {
  return { query, maps: [], offset: 0, hasMore: false, loading: true, error: "" };
}

export function useMaps(filters: Filters) {
  const query = filterParams(filters).toString();
  const [state, setState] = useState(() => initial(query));
  const wait = filters.search.trim() ? 250 : 0;

  useEffect(() => setState(initial(query)), [query]);

  useEffect(() => {
    if (!state.loading || state.query !== query) return;
    const controller = new AbortController();
    const { signal } = controller;
    const timer = window.setTimeout(
      async () => {
        try {
          const page = await api<Page>(pageUrl(query, state.offset), { signal });
          if (!signal.aborted)
            setState({ ...state, ...mergePage(state, page), loading: false, error: "" });
        } catch (reason) {
          if (!signal.aborted)
            setState({
              ...state,
              loading: false,
              error: reason instanceof Error ? reason.message : "Unable to load maps.",
            });
        }
      },
      state.offset ? 0 : wait,
    );
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, wait, state]);

  // Never display private workspace results under the public discovery tab.
  const current = state.query === query ? state : initial(query);
  return {
    ...current,
    loading: current.loading && !current.maps.length,
    loadingMore: current.loading && current.maps.length > 0,
    loadMore: () => setState((previous) => ({ ...previous, loading: true, error: "" })),
  };
}
