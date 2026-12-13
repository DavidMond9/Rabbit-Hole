import test from "node:test";
import assert from "node:assert/strict";

const { normalizeWikiResults }: typeof import("../src/lib/wikipedia") = await import(
  new URL("../src/lib/wikipedia.ts", import.meta.url).href
);

test("Wikipedia normalizer strips search markup, decodes entities, and preserves source identity", () => {
  const page = {
    title: "C#",
    key: "C_Sharp_(programming_language)",
    excerpt: "<span>C#</span> &amp; &#x3bb; &#39;code&#39;",
  };
  assert.deepEqual(normalizeWikiResults({ pages: [null, {}, page, page] }), [
    {
      title: "C#",
      sourceUrl: "https://en.wikipedia.org/wiki/C_Sharp_(programming_language)",
      description: "C# & λ 'code'",
    },
  ]);
});

test("malformed upstream data cannot supply external links or unbounded suggestions", () => {
  assert.throws(() => normalizeWikiResults({}));
  const pages = Array.from({ length: 10 }, (_, i) => ({
    key: "https://example.com/?" + i,
    title: "Title " + i,
    description: "text".repeat(500),
  }));
  const results = normalizeWikiResults({ pages });
  assert.equal(results.length, 6);
  assert.ok(
    results.every(
      (r) => new URL(r.sourceUrl).hostname === "en.wikipedia.org" && r.description.length <= 600,
    ),
  );
  assert.deepEqual(
    normalizeWikiResults({
      pages: [
        { key: "..", title: "hi" },
        { title: "x".repeat(121), key: "x" },
      ],
    }),
    [],
  );
});
