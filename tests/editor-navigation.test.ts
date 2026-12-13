import test from "node:test";
import assert from "node:assert/strict";
import { findTopics, linkedTopic, nextTopic, branchSize } from "../src/features/editor/navigation.ts";

const root = {
  id: "root",
  title: "History",
  description: "Café history",
  parentId: null,
  sourceUrl: null,
  x: 0,
  y: 0,
};
const child = { ...root, id: "a", parentId: "root", title: "Cafés" };
const nodes = [root, child];
test("search normalizes accents and prioritizes title hits without mutating the graph", () => {
  assert.deepEqual(findTopics(nodes, " CAFE "), [child, root]);
  assert.deepEqual(findTopics(nodes, "  "), [root, child]);
  assert.deepEqual(findTopics(nodes, "missing"), []);
});

test("links resolve only known topics, including encoded IDs", () => {
  assert.equal(linkedTopic(nodes, "#topic=%61"), child);
  assert.equal(linkedTopic(nodes, "#topic=unknown"), undefined);
  assert.equal(linkedTopic(nodes, "#topic=%GG"), undefined);
});

test("keyboard traversal respects branch boundaries and the home shortcut", () => {
  const sibling = { ...child, id: "b" };
  const grandchild = { ...child, id: "c", parentId: "a" };
  const graph = [...nodes, grandchild, sibling];
  assert.equal(nextTopic(graph, child, "ArrowUp"), undefined);
  assert.equal(nextTopic(graph, child, "ArrowDown"), sibling);
  assert.equal(nextTopic(graph, sibling, "ArrowUp"), child);
  assert.equal(nextTopic(graph, child, "ArrowRight"), grandchild);
  assert.equal(nextTopic(graph, grandchild, "ArrowLeft"), child);
  assert.equal(nextTopic(graph, grandchild, "Home"), root);
  assert.equal(nextTopic(graph, child, "Tab"), undefined);
});

test("delete preview excludes siblings and counts descendants regardless of record order", () => {
  const graph = [{ ...child, id: "grandchild", parentId: "a" }, ...nodes, { ...child, id: "b" }];
  assert.equal(branchSize(graph, "root"), 4);
  assert.equal(branchSize(graph, "a"), 2);
  assert.equal(branchSize(graph, "b"), 1);
});
