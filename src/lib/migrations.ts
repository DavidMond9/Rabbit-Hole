import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import type { Database } from "./db";
import { seedDatabase } from "./seed";

export async function migrate(database: Database) {
  const directory = path.join(process.cwd(), "migrations");
  const files = (await readdir(directory)).filter((name) => /^\d{3}_[a-z0-9_]+\.sql$/.test(name)).sort();
  if (files[0] !== "001_init.sql") throw new Error("Missing initial database migration.");

  await database.transaction(async (tx) => {
    if (database.kind === "postgres") await tx.query("SELECT pg_advisory_xact_lock(74123891)");
    await tx.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
      version text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now()
    )`);
    const { rows } = await tx.query<{ version: string }>("SELECT version FROM schema_migrations");
    const applied = new Set(rows.map((row) => row.version));
    for (const file of files) {
      const version = path.basename(file, ".sql");
      if (applied.has(version)) continue;
      // Delegate statement boundaries, including dollar-quoted functions, to PostgreSQL.
      await tx.exec(await readFile(path.join(directory, file), "utf8"));
      await tx.query("INSERT INTO schema_migrations (version) VALUES ($1)", [version]);
    }
    if (!applied.has("001_init")) await seedDatabase(tx);
  });
}
