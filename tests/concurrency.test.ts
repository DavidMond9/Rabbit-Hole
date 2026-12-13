import { test } from "node:test";
import assert from "node:assert/strict";
import type { TopicMap } from "../src/lib/types";

const base = process.env.BASE_URL ?? "http://127.0.0.1:3000";

test("concurrent branch writes cannot both claim the final available topic", async (t) => {
  const nodes = Array.from({ length: 199 }, (_, index) => ({
    id: String(index),
    parentId: index ? "0" : null,
    title: "Node " + index,
    description: "x".repeat(500),
    sourceUrl: null,
    x: index * 270,
    y: 0,
  }));
  // This valid backup is larger than the normal JSON API write limit.
  const restored = await fetch(base + "/api/import", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ version: 1, title: "Contention", category: "Ideas", nodes }),
  });
  assert.equal(restored.status, 201);
  const map: TopicMap = (await restored.json()).map;
  const cookie = restored.headers.getSetCookie()[0].split(";")[0];
  const path = base + "/api/maps/" + map.id;
  t.after(async () => {
    assert.ok((await fetch(path, { method: "DELETE", headers: { cookie } })).ok);
  });
  const root = map.nodes.find((topic) => topic.parentId === null)!;
  const results = await Promise.all(
    ["A", "B"].map((title) =>
      fetch(path + "/nodes", {
        method: "POST",
        headers: { cookie, "Content-Type": "application/json" },
        body: JSON.stringify({ parentId: root.id, title }),
      }),
    ),
  );
  assert.deepEqual(results.map((result) => result.status).sort(), [201, 422]);
  const final: TopicMap = (await (await fetch(path, { headers: { cookie } })).json()).map;
  assert.equal(final.nodes.length, 200);
  assert.equal(final.nodes.filter((node) => ["A", "B"].includes(node.title)).length, 1);
  assert.equal((await fetch(path)).status, 404);
});
