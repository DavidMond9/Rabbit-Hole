import { NextRequest } from "next/server";
import { apiRoute, parseBody } from "@/lib/api";
import { listMaps, createMap, ApiError } from "@/lib/repository";
import { createMapSchema, categories } from "@/lib/validation";
export const runtime = "nodejs";
export async function GET(request: NextRequest) {
  return apiRoute(request, async (owner) => {
    const p = request.nextUrl.searchParams;
    const scope = p.get("scope") || "discover";
    const q = p.get("q")?.trim();
    const category = p.get("category") || undefined;
    if (
      !["discover", "mine"].includes(scope) ||
      (q && (q.length > 120 || q.includes("\0"))) ||
      (category && !categories.includes(category as (typeof categories)[number]))
    )
      throw new ApiError(400, "Invalid map filters.");
    const limit = p.get("limit") ?? "60";
    const offset = p.get("offset") ?? "0";
    if (
      !/^\d+$/.test(limit) ||
      Number(limit) < 1 ||
      Number(limit) > 60 ||
      !/^\d+$/.test(offset) ||
      Number(offset) > 2147483647
    ) {
      throw new ApiError(400, "Use an integer limit of 1–60 and a non-negative integer offset.");
    }
    return listMaps(owner, { scope, q, category, limit: Number(limit), offset: Number(offset) });
  });
}
export async function POST(request: NextRequest) {
  return apiRoute(
    request,
    async (owner) => ({ map: await createMap(owner!, await parseBody(request, createMapSchema)) }),
    { write: true, status: 201 },
  );
}
