import { test } from "node:test";
import assert from "node:assert/strict";
import { backupSchema } from "../src/features/import/schema.ts";

const root = { id: "r", parentId: null, title: "Origin", x: 0, y: 0 };
const child = { ...root, id: "a", parentId: "r" };
const file = { version: 1, title: "Map", category: "Science", nodes: [child, root] };
test("backups can list children before parents without trusting ownership metadata", () => {
  assert.equal(backupSchema.parse(file).nodes.length, 2);
  for (const extra of [{ version: 2 }, { isPublic: true }, { owner_hash: "claim" }, { nodes: [] }]) {
    assert.equal(backupSchema.safeParse({ ...file, ...extra }).success, false);
  }
});
test("backup validation rejects orphans, cycles, duplicate IDs, unsafe URLs and second roots", () => {
  for (const nodes of [
    [root, child, child],
    [root, { ...child, parentId: "missing" }],
    [root, { ...child, parentId: "b" }, { ...child, id: "b", parentId: "a" }],
    [root, { ...child, sourceUrl: "javascript:alert(1)" }],
    [root, { ...child, parentId: null }],
  ]) {
    assert.equal(backupSchema.safeParse({ ...file, nodes }).success, false);
  }
});
