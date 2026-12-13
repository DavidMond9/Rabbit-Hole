import { z } from "zod";
import type { NextRequest } from "next/server";
import { ApiError } from "@/lib/repository";
import { apiRoute, parseBody } from "@/lib/api";
import { backupSchema } from "@/features/import/schema";
import { restore } from "@/features/import/restore";
import { backupBytes } from "@/features/import/limits";

export async function POST(request: NextRequest) {
  return apiRoute(
    request,
    async (owner) => {
      try {
        const backup = await parseBody(request, backupSchema, backupBytes);
        return { map: await restore(owner!, backup) };
      } catch (error) {
        if (error instanceof z.ZodError) {
          throw new ApiError(
            400,
            "Choose a valid Rabbit Hole JSON export with one connected topic tree.",
          );
        }
        throw error;
      }
    },
    { write: true, status: 201 },
  );
}
