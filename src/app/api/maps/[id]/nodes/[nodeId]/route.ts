import { NextRequest } from "next/server";
import { apiRoute, parseBody } from "@/lib/api";
import { updateNode, deleteNode } from "@/lib/repository";
import { patchNodeSchema } from "@/lib/validation";
export const runtime = "nodejs";
type Context = { params: Promise<{ id: string; nodeId: string }> };
export async function PATCH(request: NextRequest, context: Context) {
  return apiRoute(
    request,
    async (owner) => {
      const { id, nodeId } = await context.params;
      return { map: await updateNode(id, nodeId, owner!, await parseBody(request, patchNodeSchema)) };
    },
    { write: true },
  );
}
export async function DELETE(request: NextRequest, context: Context) {
  return apiRoute(
    request,
    async (owner) => {
      const { id, nodeId } = await context.params;
      return { map: await deleteNode(id, nodeId, owner!) };
    },
    { write: true },
  );
}
