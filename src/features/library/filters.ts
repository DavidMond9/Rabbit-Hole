export type Scope = "discover" | "mine";
export type Filters = { scope: Scope; category: string; search: string };
export const defaults: Filters = { scope: "discover", category: "All topics", search: "" };

export function parseFilters(params: URLSearchParams, categories: readonly string[]): Filters {
  const category = params.get("category");
  return {
    scope: params.get("scope") === "mine" ? "mine" : "discover",
    category: category && categories.includes(category) ? category : defaults.category,
    search: (params.get("q") ?? "").slice(0, 120),
  };
}

export function filterParams(filters: Filters) {
  const params = new URLSearchParams();
  if (filters.scope !== defaults.scope) params.set("scope", filters.scope);
  if (filters.category !== defaults.category) params.set("category", filters.category);
  if (filters.search.trim()) params.set("q", filters.search.trim());
  return params;
}
