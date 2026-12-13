import { NextRequest } from "next/server";
import { apiRoute } from "@/lib/api";
import { ApiError } from "@/lib/repository";
import { normalizeWikiResults, wikiUserAgent } from "@/lib/wikipedia";
export const runtime = "nodejs";
export async function GET(request: NextRequest) {
  return apiRoute(request, async () => {
    const query = request.nextUrl.searchParams.get("q")?.trim() || "";
    if (query.length < 2 || query.length > 120)
      throw new ApiError(400, "Search with between 2 and 120 characters.");
    try {
      const url = new URL("https://en.wikipedia.org/w/rest.php/v1/search/page");
      url.searchParams.set("q", query);
      url.searchParams.set("limit", "6");
      const result = await fetch(url, {
        headers: { "User-Agent": wikiUserAgent() },
        signal: AbortSignal.timeout(8000),
        next: { revalidate: 3600 },
      });
      if (!result.ok) throw new Error(`Wikipedia returned ${result.status}`);
      return { suggestions: normalizeWikiResults(await result.json()) };
    } catch {
      throw new ApiError(
        503,
        "Wikipedia suggestions are unavailable right now. You can still add a topic manually.",
      );
    }
  });
}
