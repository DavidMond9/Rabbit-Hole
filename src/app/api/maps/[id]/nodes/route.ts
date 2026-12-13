import { NextRequest } from "next/server";
import { apiRoute, parseBody } from "@/lib/api";
import { addNode } from "@/lib/repository";
import { createNodeSchema } from "@/lib/validation";
export const runtime = "nodejs";
export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  return apiRoute(
    request,
    async (owner) => ({
      map: await addNode((await context.params).id, owner!, await parseBody(request, createNodeSchema)),
    }),
    { write: true, status: 201 },
  );
}
