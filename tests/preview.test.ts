import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
const base = process.env.BASE_URL || "http://127.0.0.1:3000";

test("link previews reveal titles only while a map is public", async () => {
  const title = "Research " + randomUUID();
  const created = await fetch(base + "/api/maps", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });
  const { map } = await created.json();
  const headers = {
    cookie: created.headers.getSetCookie()[0].split(";")[0],
    "Content-Type": "application/json",
  };
  const path = base + "/api/maps/" + map.id;
  const preview = async () =>
    (
      await fetch(base + "/map/" + map.id, { headers: { ...headers, "user-agent": "Twitterbot" } })
    ).text();
  try {
    for (const isPublic of [false, true, false]) {
      assert.ok(
        (await fetch(path, { method: "PATCH", headers, body: JSON.stringify({ isPublic }) })).ok,
      );
      const html = await preview();
      assert.equal(html.includes(title), isPublic);
      if (isPublic) assert.ok(html.includes('property="og:title"'));
      else assert.ok(html.includes("noindex"));
    }
  } finally {
    await fetch(path, { method: "DELETE", headers });
  }
});
