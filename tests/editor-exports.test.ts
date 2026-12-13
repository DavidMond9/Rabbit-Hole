import test from "node:test";
import assert from "node:assert/strict";
import { exportName, exportJSON, exportMarkdown } from "../src/features/editor/exports.ts";
import type { TopicMap } from "../src/lib/types";

const root = {
  id: "root",
  parentId: null,
  title: "Ocean",
  description: "Waves",
  sourceUrl: null,
  x: 1,
  y: 2,
};
const child = {
  ...root,
  id: "child",
  parentId: "root",
  title: "Currents",
  sourceUrl: "https://example.org/",
};
const map: TopicMap = {
  id: "private-id",
  title: "Ocean",
  description: "One map",
  category: "Science",
  isOwner: true,
  isPublic: false,
  author: "Explorer",
  nodes: [child, root],
  remixOf: null,
  updatedAt: "",
  createdAt: "",
};

test("JSON preserves coordinates and parent references while excluding ownership and publication metadata", () => {
  assert.deepEqual(JSON.parse(exportJSON(map)), {
    title: "Ocean",
    description: map.description,
    category: map.category,
    version: 1,
    nodes: map.nodes,
  });
});

test("download names use a bounded portable stem", () => {
  assert.equal(exportName("../東京 / Café."), "rabbit-hole-東京-Café");
  assert.equal(exportName("..."), "rabbit-hole");
  assert.ok(exportName("123".repeat(250)).length < 80);
});

test("Markdown is parent-first, preserves citations and escapes authored markup", () => {
  const text = exportMarkdown({ ...map, description: "<img> ![image](example.com)" });
  assert.match(text, /- \*\*Ocean\*\* — Waves\n  - \*\*Currents\*\*/);
  assert.ok(text.includes("[Source](<https://example.org/>)"));
  assert.ok(text.includes("&lt;img&gt;"));
  assert.ok(!text.includes("![image]"));
});
