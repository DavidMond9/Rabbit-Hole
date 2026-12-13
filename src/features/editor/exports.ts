import type { TopicMap } from "@/lib/types";

export function exportName(title: string) {
  const slug = title
    .normalize("NFKC")
    .trim()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .slice(0, 64)
    .replace(/^-+|-+$/g, "");
  return slug ? "rabbit-hole-" + slug : "rabbit-hole";
}

export function exportJSON(map: TopicMap) {
  return JSON.stringify(
    {
      version: 1,
      title: map.title,
      description: map.description,
      category: map.category,
      nodes: map.nodes.map(({ id, parentId, title, description, sourceUrl, x, y }) => ({
        id,
        parentId,
        title,
        description,
        sourceUrl,
        x,
        y,
      })),
    },
    null,
    2,
  );
}

function escapeMarkdown(text: string) {
  return text
    .trim()
    .replace(/\s+/g, " ")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/[\\\[\]*_#~!`|]/g, "\\$&");
}

export function exportMarkdown(map: TopicMap) {
  const children = new Map<string | null, TopicMap["nodes"]>();
  for (const node of map.nodes) {
    const branch = children.get(node.parentId) ?? [];
    branch.push(node);
    children.set(node.parentId, branch);
  }
  const lines = ["# " + escapeMarkdown(map.title), "", escapeMarkdown(map.description), ""];
  function visit(parentId: string | null, indent: string) {
    for (const node of children.get(parentId) ?? []) {
      const label = escapeMarkdown(node.title);
      const note = node.description ? " — " + escapeMarkdown(node.description) : "";
      const source =
        node.sourceUrl && /^https?:\/\//i.test(node.sourceUrl)
          ? " [Source](<" + new URL(node.sourceUrl).href + ">)"
          : "";
      lines.push(indent + "- **" + label + "**" + note + source);
      visit(node.id, indent + "  ");
    }
  }
  visit(null, "");
  return lines.join("\n") + "\n";
}
