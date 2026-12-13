import type { MapNode } from "@/lib/types";

function normalize(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

export function findTopics(nodes: MapNode[], query: string) {
  const needle = normalize(query.trim());
  const headings: MapNode[] = [];
  const notes: MapNode[] = [];
  for (const node of nodes) {
    if (normalize(node.title).includes(needle)) headings.push(node);
    else if (normalize(node.description).includes(needle)) notes.push(node);
  }
  return [...headings, ...notes];
}

export function linkedTopic(nodes: MapNode[], hash: string) {
  const id = new URLSearchParams(hash.replace(/^#/, "")).get("topic");
  return nodes.find((node) => node.id === id);
}

export function nextTopic(nodes: MapNode[], current: MapNode, key: string) {
  switch (key) {
    case "Home":
      return nodes.find((node) => !node.parentId);
    case "ArrowLeft":
      return nodes.find((node) => node.id === current.parentId);
    case "ArrowRight":
      return nodes.find((node) => node.parentId === current.id);
    case "ArrowUp":
    case "ArrowDown": {
      const siblings = nodes.filter((node) => node.parentId === current.parentId);
      const index = siblings.findIndex((node) => node.id === current.id);
      return siblings[index + (key === "ArrowUp" ? -1 : 1)];
    }
    default:
      return undefined;
  }
}

export function branchSize(nodes: MapNode[], id: string) {
  const children = new Map<string, string[]>();
  for (const node of nodes) {
    if (!node.parentId) continue;
    const siblings = children.get(node.parentId) ?? [];
    siblings.push(node.id);
    children.set(node.parentId, siblings);
  }
  const branch = new Set([id]);
  for (const parent of branch) {
    for (const child of children.get(parent) ?? []) branch.add(child);
  }
  return branch.size;
}
