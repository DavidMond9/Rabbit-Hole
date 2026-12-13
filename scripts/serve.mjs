import { cp } from "node:fs/promises";
import { resolve } from "node:path";

// Keep mutable workspace data outside the disposable build directory.
process.env.HOSTNAME = "127.0.0.1";
if (process.env.PGLITE_DATA_DIR !== "memory://") {
  process.env.PGLITE_DATA_DIR = resolve(process.env.PGLITE_DATA_DIR || ".data/rabbit-hole");
}
for (const directory of ["public", ".next/static", "migrations"]) {
  await cp(directory, ".next/standalone/" + directory, { recursive: true });
}
await import("../.next/standalone/server.js");
