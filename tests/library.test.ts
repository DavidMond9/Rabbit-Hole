import { strict as assert } from "node:assert";
import test from "node:test";
import { defaults, filterParams, parseFilters } from "../src/features/library/filters.ts";
import { mergePage, pageUrl } from "../src/features/library/paging.ts";

test("links reproduce workspace and literal search characters on navigation", () => {
  const filters = { scope: "mine" as const, category: "Science", search: "磁場, C++ & A/B? #1" };
  const query = filterParams(filters).toString();
  const url = new URL(pageUrl(query, 12), "https://example.org");
  assert.equal(url.pathname, "/api/maps");
  assert.equal(url.searchParams.get("offset"), "12");
  assert.equal(url.searchParams.get("limit"), "12");
  assert.deepEqual(parseFilters(url.searchParams, ["Science"]), filters);
});

test("unknown scope and category revert to discovery and long search terms are bounded", () => {
  const malformed = new URLSearchParams({ scope: "owner", category: "none", q: "x".repeat(300) });
  assert.deepEqual(parseFilters(malformed, ["Science"]), { ...defaults, search: "x".repeat(120) });
  assert.equal(filterParams({ ...defaults, search: "   " }).toString(), "");
});

test("a repeated boundary map updates in place without shifting the next server offset", () => {
  const first = {
    maps: [
      { id: "a", title: "First" },
      { id: "b", title: "Old" },
    ],
    offset: 2,
  };
  const page = {
    maps: [
      { id: "b", title: "New" },
      { id: "c", title: "Third" },
    ],
    hasMore: true,
  };
  const result = mergePage(first, page);
  assert.deepEqual(
    result.maps.map((m) => m.title),
    ["First", "New", "Third"],
  );
  assert.equal(result.offset, 4);
  assert.equal(result.hasMore, true);
  assert.equal(first.maps[1].title, "Old");
});

test("stop paging when the visible collection shrinks between requests", () => {
  const initial = { maps: [{ id: "a" }], offset: 1 };
  const result = mergePage(initial, { maps: [], hasMore: true });
  assert.deepEqual(result, { ...initial, hasMore: false });
});
