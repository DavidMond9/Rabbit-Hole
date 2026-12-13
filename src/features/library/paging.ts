export const pageSize = 12;

export function pageUrl(query: string, offset: number) {
  const params = new URLSearchParams(query);
  params.set("limit", String(pageSize));
  params.set("offset", String(offset));
  return `/api/maps?${params}`;
}

// New publications can push a previously seen result into the following page.
// Count the raw rows consumed, but render a single up-to-date card per map.
export function mergePage<T extends { id: string }>(
  current: { maps: T[]; offset: number },
  page: { maps: T[]; hasMore: boolean },
) {
  const unique = new Map(current.maps.map((map) => [map.id, map]));
  for (const map of page.maps) unique.set(map.id, map);
  return {
    maps: [...unique.values()],
    offset: current.offset + page.maps.length,
    hasMore: Boolean(page.hasMore && page.maps.length),
  };
}
