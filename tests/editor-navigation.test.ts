import test from "node:test";
import assert from "node:assert/strict";
import { findTopics } from "../src/features/editor/navigation.ts";

const root = { id: "root", title: "History", description: "Café history", parentId: null, sourceUrl: null, x: 0, y: 0 };
const child = { ...root, id: "a", parentId: "root", title: "Cafés" };
const nodes = [root, child];
test("search normalizes accents and prioritizes title hits without mutating the graph", () => {
  assert.deepEqual(findTopics(nodes, " CAFE "), [child, root]);
  assert.deepEqual(findTopics(nodes, "  "), [root, child]);
  assert.deepEqual(findTopics(nodes, "missing"), []);
});
