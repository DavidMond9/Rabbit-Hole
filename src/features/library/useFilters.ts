import { useEffect, useState } from "react";
import { categories } from "@/components/shared";
import { defaults, filterParams, parseFilters, type Filters, type Scope } from "./filters";

export function useFilters() {
  const [filters, setFilters] = useState(defaults);
  useEffect(() => {
    const restore = () => setFilters(parseFilters(new URLSearchParams(location.search), categories));
    restore();
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);

  function navigate(next: Filters, replace = false) {
    const url = new URL(window.location.href);
    for (const key of ["q", "scope", "category"]) url.searchParams.delete(key);
    filterParams(next).forEach((value, key) => url.searchParams.set(key, value));
    if (next.scope !== filters.scope) url.hash = "";
    if (url.href !== window.location.href) {
      if (replace) window.history.replaceState(null, "", url);
      else window.history.pushState(null, "", url);
    }
    setFilters(next);
  }

  return {
    ...filters,
    changeScope: (scope: Scope) => navigate({ ...defaults, scope }),
    setSearch: (search: string) => navigate({ ...filters, search }, true),
    setCategory: (category: string) => navigate({ ...filters, category }),
  };
}
