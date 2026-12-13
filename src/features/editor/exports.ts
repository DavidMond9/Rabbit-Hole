import type { TopicMap } from "@/lib/types";

export function exportName(title: string) {
  const slug = title.normalize("NFKC").trim().replace(/[^\p{L}\p{N}]+/gu, "-")
    .slice(0, 64).replace(/^-+|-+$/g, "");
  return slug ? "rabbit-hole-" + slug : "rabbit-hole";
}

export function exportJSON(map: TopicMap) {
  return JSON.stringify({
    version: 1,
    title: map.title,
    description: map.description,
    category: map.category,
    nodes: map.nodes.map(({ id, parentId, title, description, sourceUrl, x, y }) =>
      ({ id, parentId, title, description, sourceUrl, x, y })),
  }, null, 2);
}
