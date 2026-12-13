import { createHash, randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { ApiError } from "./repository";

const COOKIE = "rabbit_hole_workspace";
export function hashWorkspace(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
export function assertSameOrigin(request: NextRequest): void {
  if (request.headers.get("sec-fetch-site") === "cross-site")
    throw new ApiError(403, "Cross-origin changes are not allowed.");
  const origin = request.headers.get("origin");
  if (!origin) return; // Non-browser API clients may omit Origin; browser cross-site requests are rejected above.
  let supplied: URL;
  try {
    supplied = new URL(origin);
  } catch {
    throw new ApiError(403, "Invalid request origin.");
  }
  if (process.env.APP_ORIGIN) {
    if (supplied.origin !== new URL(process.env.APP_ORIGIN).origin)
      throw new ApiError(403, "Cross-origin changes are not allowed.");
  } else {
    const host = request.headers.get("host") || request.nextUrl.host;
    if (!["http:", "https:"].includes(supplied.protocol) || supplied.host !== host)
      throw new ApiError(403, "Cross-origin changes are not allowed.");
  }
}
export async function parseBody<T>(
  request: NextRequest,
  schema: z.ZodType<T>,
  byteLimit = 65536,
): Promise<T> {
  if (request.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase() !== "application/json")
    throw new ApiError(415, "Send an application/json request.");
  const reader = request.body?.getReader();
  if (!reader) throw new ApiError(400, "A JSON body is required.");
  const chunks: Uint8Array[] = [];
  let bytes = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > byteLimit) {
      await reader.cancel();
      throw new ApiError(413, "Request is too large.");
    }
    chunks.push(value);
  }
  let body: unknown;
  try {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(Buffer.concat(chunks));
    body = JSON.parse(text, (_key, value) => {
      if (typeof value === "string" && (value.includes("\0") || !value.isWellFormed())) {
        throw new Error("Unsupported text encoding.");
      }
      return value;
    });
  } catch {
    throw new ApiError(400, "The request body is not valid JSON.");
  }
  return schema.parse(body);
}
export async function apiRoute(
  request: NextRequest,
  work: (owner: string | null) => Promise<unknown>,
  options: { write?: boolean; status?: number } = {},
): Promise<NextResponse> {
  try {
    if (options.write) assertSameOrigin(request);
    const existing = request.cookies.get(COOKIE)?.value;
    const valid = existing && /^[a-f0-9]{64}$/.test(existing) ? existing : null;
    const token = valid || (options.write ? randomBytes(32).toString("hex") : null);
    const data = await work(token ? hashWorkspace(token) : null);
    const response = NextResponse.json(data, {
      status: options.status ?? 200,
      headers: { "Cache-Control": "no-store" },
    });
    if (token && !valid)
      response.cookies.set(COOKIE, token, {
        httpOnly: true,
        sameSite: "lax",
        secure:
          request.nextUrl.protocol === "https:" ||
          process.env.APP_ORIGIN?.startsWith("https://") === true,
        path: "/",
        maxAge: 60 * 60 * 24 * 365,
      });
    return response;
  } catch (error) {
    const status = error instanceof ApiError ? error.status : error instanceof z.ZodError ? 400 : 500;
    const message =
      error instanceof ApiError
        ? error.message
        : error instanceof z.ZodError
          ? error.issues[0]?.message || "Invalid request."
          : "Something went wrong. Please try again.";
    if (status === 500) console.error("[Rabbit Hole API]", error);
    return NextResponse.json({ error: message }, { status, headers: { "Cache-Control": "no-store" } });
  }
}
