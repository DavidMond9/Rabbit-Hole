import assert from "node:assert/strict";
import test from "node:test";

const base = process.env.BASE_URL ?? "http://127.0.0.1:3000";
const endpoint = new URL("/api/maps", base);

test("invalid restores reject ownership claims before issuing a workspace cookie", async () => {
  const body = {
    version: 1,
    title: "Forged ownership",
    isPublic: true,
    owner_hash: "other",
    nodes: [{ id: "root", parentId: null, title: "Root", x: 0, y: 0 }],
  };
  const response = await fetch(new URL("/api/import", base), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  assert.equal(response.status, 400);
  assert.equal(response.headers.has("set-cookie"), false);
  assert.match((await response.json()).error, /Rabbit Hole JSON export/);
});

test("writes reject malformed UTF-8, invalid database text and oversized bodies before persistence", async () => {
  const cases: [string | Uint8Array<ArrayBuffer>, number, string?][] = [
    [JSON.stringify({ title: "bad\0text" }), 400],
    [JSON.stringify({ title: "unpaired\ud800" }), 400],
    [new Uint8Array([0x7b, 0x22, 0xff, 0x22, 0x7d]), 400],
    ["{", 400],
    ["{}", 415, "application/jsonp"],
    ["{}", 415, "text/plain;application/json"],
    [JSON.stringify({ title: "a".repeat(65536) }), 413],
  ];
  for (const [body, expected, type = "application/json; charset=utf-8"] of cases) {
    const result = await fetch(endpoint, { method: "POST", body, headers: { "Content-Type": type } });
    assert.equal(result.status, expected);
    assert.equal(result.headers.has("set-cookie"), false);
    assert.ok((await result.json()).error);
  }
  assert.equal((await fetch(endpoint.href + "?q=a%00b")).status, 400);
});
