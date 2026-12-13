import { NextRequest } from "next/server";
import { apiRoute, parseBody } from "@/lib/api";
import { getMap, updateMap, deleteMap } from "@/lib/repository";
import { patchMapSchema } from "@/lib/validation";
export const runtime = "nodejs";
type Context = { params: Promise<{ id: string }> };
export async function GET(request: NextRequest, context: Context) {
  return apiRoute(request, async (owner) => ({ map: await getMap((await context.params).id, owner) }));
}
export async function PATCH(request: NextRequest, context: Context) {
  return apiRoute(
    request,
    async (owner) => ({
      map: await updateMap((await context.params).id, owner!, await parseBody(request, patchMapSchema)),
    }),
    { write: true },
  );
}
export async function DELETE(request: NextRequest, context: Context) {
  return apiRoute(
    request,
    async (owner) => {
      await deleteMap((await context.params).id, owner!);
      return { ok: true };
    },
    { write: true },
  );
}
