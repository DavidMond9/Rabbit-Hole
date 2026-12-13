import { NextRequest } from "next/server";
import { apiRoute } from "@/lib/api";
import { getDatabase } from "@/lib/db";
export const runtime = "nodejs";
export async function GET(request: NextRequest) {
  return apiRoute(request, async () => {
    const db = await getDatabase();
    await db.query("SELECT 1");
    return { ok: true, database: db.kind };
  });
}
