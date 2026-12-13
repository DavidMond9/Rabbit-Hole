import { NextRequest } from "next/server";
import { apiRoute } from "@/lib/api";
import { remixMap } from "@/lib/repository";
export const runtime = "nodejs";
export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  return apiRoute(
    request,
    async (owner) => ({ map: await remixMap((await context.params).id, owner!) }),
    { write: true, status: 201 },
  );
}
