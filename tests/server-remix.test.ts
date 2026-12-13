import assert from "node:assert/strict";
import test from "node:test";
import type { TopicMap } from "../src/lib/types";

const base = process.env.BASE_URL ?? "http://127.0.0.1:3000";

function edges(map: TopicMap) {
  const titles = new Map(map.nodes.map((n) => [n.id, n.title]));
  return map.nodes
    .map((n) => ({
      parent: n.parentId ? titles.get(n.parentId) : null,
      title: n.title,
      url: n.sourceUrl,
      note: n.description,
      x: n.x,
      y: n.y,
    }))
    .sort((a, b) => a.title.localeCompare(b.title));
}

test("remix remaps an entire multi-level tree with fresh identities and preserves sources", async (t) => {
  const sourceUrl = new URL("/api/maps/consciousness", base);
  const original: TopicMap = (await (await fetch(sourceUrl)).json()).map;
  const response = await fetch(sourceUrl.href + "/remix", { method: "POST" });
  const copy: TopicMap = (await response.json()).map;
  const cookie = response.headers.getSetCookie()[0].split(";")[0];
  t.after(async () => {
    const removed = await fetch(new URL("/api/maps/" + copy.id, base), {
      method: "DELETE",
      headers: { cookie },
    });
    assert.ok(removed.ok);
  });
  assert.deepEqual(edges(copy), edges(original));
  const originalIds = new Set(original.nodes.map((n) => n.id));
  assert.ok(copy.nodes.every((n) => !originalIds.has(n.id)));
  assert.equal(copy.remixOf, original.id);
  assert.equal(copy.isPublic, false);
});
