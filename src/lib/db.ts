import { PGlite } from "@electric-sql/pglite";
import { Pool } from "pg";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { migrate } from "./migrations";

export interface QueryResult<T> {
  rows: T[];
}
export interface SqlExecutor {
  query<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<QueryResult<T>>;
}
export interface Transaction extends SqlExecutor {
  exec(script: string): Promise<void>;
}
export interface Database extends SqlExecutor {
  kind: "postgres" | "pglite";
  transaction<T>(work: (sql: Transaction) => Promise<T>): Promise<T>;
}
const globalDb = globalThis as typeof globalThis & { rabbitDatabase?: Promise<Database> };

async function connectDatabase(): Promise<Database> {
  let database: Database;
  if (process.env.DATABASE_URL) {
    const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 10 });
    database = {
      kind: "postgres",
      query: async <T>(sql: string, params?: unknown[]) => ({
        rows: (await pool.query(sql, params)).rows as T[],
      }),
      transaction: async (work) => {
        const client = await pool.connect();
        try {
          await client.query("BEGIN");
          const result = await work({
            exec: async (script) => {
              await client.query(script);
            },
            query: async <T>(sql: string, params?: unknown[]) => ({
              rows: (await client.query(sql, params)).rows as T[],
            }),
          });
          await client.query("COMMIT");
          return result;
        } catch (error) {
          await client.query("ROLLBACK");
          throw error;
        } finally {
          client.release();
        }
      },
    };
  } else {
    const dataPath = process.env.PGLITE_DATA_DIR || path.join(process.cwd(), ".data", "rabbit-hole");
    if (dataPath !== "memory://") await mkdir(dataPath, { recursive: true });
    const pg = new PGlite(dataPath);
    await pg.waitReady;
    database = {
      kind: "pglite",
      query: async <T>(sql: string, params?: unknown[]) => ({
        rows: (await pg.query<T>(sql, params)).rows,
      }),
      transaction: async (work) =>
        pg.transaction(async (tx) =>
          work({
            exec: async (script) => {
              await tx.exec(script);
            },
            query: async <T>(sql: string, params?: unknown[]) => ({
              rows: (await tx.query<T>(sql, params)).rows,
            }),
          }),
        ),
    };
  }
  await migrate(database);
  return database;
}

export function getDatabase(): Promise<Database> {
  globalDb.rabbitDatabase ??= connectDatabase().catch((error) => {
    globalDb.rabbitDatabase = undefined;
    throw error;
  });
  return globalDb.rabbitDatabase;
}
