import type { TopicSuggestion } from "./types";

// The repository link identifies the caller and provides a contact route.
// Forks should set WIKIPEDIA_USER_AGENT to their own project and contact URL.
export function wikiUserAgent() {
  return (
    process.env.WIKIPEDIA_USER_AGENT?.trim() ||
    "RabbitHole/0.1 (https://github.com/DavidMond9/Rabbit-Hole)"
  );
}

const entities: Record<string, string> = {
  amp: "&",
  apos: "'",
  quot: '"',
  lt: "<",
  gt: ">",
  nbsp: " ",
};

function plainText(input: unknown) {
  if (typeof input !== "string") return "";
  return input
    .replace(/<[^>]*>/g, "")
    .replace(/&(amp|apos|quot|lt|gt|nbsp|#\d+|#x[\da-fA-F]+);/g, (entity: string, name: string) => {
      if (name in entities) return entities[name];
      const code = name.startsWith("#x") ? parseInt(name.slice(2), 16) : Number(name.slice(1));
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : entity;
    })
    .replace(/\0/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toWellFormed();
}

export function normalizeWikiResults(payload: unknown): TopicSuggestion[] {
  if (
    !payload ||
    typeof payload !== "object" ||
    !("pages" in payload) ||
    !Array.isArray(payload.pages)
  ) {
    throw new Error("Malformed search response.");
  }
  const results: TopicSuggestion[] = [];
  const seen = new Set<string>();
  for (const page of payload.pages) {
    if (!page || typeof page.key !== "string" || typeof page.title !== "string") continue;
    const key = page.key.trim();
    const title = page.title.trim();
    if (!key || !title || title.length > 120 || !key.isWellFormed() || !title.isWellFormed()) continue;
    if (
      key.length > 512 ||
      seen.has(key) ||
      key === "." ||
      key === ".." ||
      /[\0-\x1f]/.test(title + key)
    )
      continue;
    const sourceUrl = "https://en.wikipedia.org/wiki/" + encodeURIComponent(key);
    if (sourceUrl.length > 2048) continue;
    seen.add(key);
    const description = (plainText(page.description) || plainText(page.excerpt))
      .slice(0, 600)
      .toWellFormed();
    results.push({ title, sourceUrl, description });
    if (results.length === 6) break;
  }
  return results;
}
