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
  return nodes.find(node => node.id === id);
}
