import type { NextRequest } from "next/server";
import { apiRoute, parseBody } from "@/lib/api";
import { backupSchema } from "@/features/import/schema";
import { restore } from "@/features/import/restore";
import { backupBytes } from "@/features/import/limits";

export async function POST(request: NextRequest) {
  return apiRoute(
    request,
    async (owner) => ({
      map: await restore(owner!, await parseBody(request, backupSchema, backupBytes)),
    }),
    { write: true, status: 201 },
  );
}
