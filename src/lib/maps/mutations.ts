import { randomUUID } from "node:crypto";
import { getDatabase, type SqlExecutor } from "../db";
import type { TopicMap } from "../types";
import { ApiError, readMap, visibleRow } from "./access";
import type { CreateMapInput, PatchMapInput } from "../validation";

/** Call from the insert transaction, including imports, before allocating a map. */
export async function checkMapLimit(sql: SqlExecutor, owner: string, kind: "pglite" | "postgres") {
  // PGlite serializes transactions; shared PostgreSQL needs an owner-level lock.
  if (kind === "postgres")
    await sql.query("SELECT pg_advisory_xact_lock(hashtext($1)::bigint)", [owner]);
  const { rows } = await sql.query<{ count: string }>(
    "SELECT count(*) AS count FROM maps WHERE owner_hash=$1",
    [owner],
  );
  if (Number(rows[0].count) >= 200)
    throw new ApiError(429, "This workspace has reached its 200-map limit.");
}
export async function createMap(owner: string, data: CreateMapInput): Promise<TopicMap> {
  const db = await getDatabase();
  return db.transaction(async (sql) => {
    await checkMapLimit(sql, owner, db.kind);
    const id = randomUUID();
    await sql.query(
      "INSERT INTO maps (id,owner_hash,title,description,category) VALUES ($1,$2,$3,$4,$5)",
      [id, owner, data.title, data.description, data.category],
    );
    await sql.query("INSERT INTO nodes (id,map_id,title,description) VALUES ($1,$2,$3,$4)", [
      randomUUID(),
      id,
      data.title,
      data.description,
    ]);
    return readMap(sql, id, owner);
  });
}
export async function updateMap(id: string, owner: string, data: PatchMapInput): Promise<TopicMap> {
  const db = await getDatabase();
  return db.transaction(async (sql) => {
    await visibleRow(sql, id, owner, true);
    const values: unknown[] = [id];
    const columns = {
      title: "title",
      description: "description",
      category: "category",
      isPublic: "is_public",
    } as const;
    const assignments = Object.entries(data).map(
      ([key, value]) => `${columns[key as keyof typeof columns]}=$${values.push(value)}`,
    );
    await sql.query(`UPDATE maps SET ${assignments.join(",")}, updated_at=now() WHERE id=$1`, values);
    if (data.title !== undefined)
      await sql.query("UPDATE nodes SET title=$1 WHERE map_id=$2 AND parent_id IS NULL", [
        data.title,
        id,
      ]);
    return readMap(sql, id, owner);
  });
}
export async function deleteMap(id: string, owner: string): Promise<void> {
  const db = await getDatabase();
  await db.transaction(async (sql) => {
    await visibleRow(sql, id, owner, true);
    await sql.query("DELETE FROM maps WHERE id=$1", [id]);
  });
}
export async function remixMap(id: string, owner: string): Promise<TopicMap> {
  const db = await getDatabase();
  return db.transaction(async (sql) => {
    // Writers lock this row too, so the source and its nodes stay consistent during copying.
    const source = await visibleRow(sql, id, owner, "share");
    await checkMapLimit(sql, owner, db.kind);
    const newId = randomUUID();
    await sql.query(
      "INSERT INTO maps (id,owner_hash,title,description,category,remix_of) VALUES ($1,$2,$3,$4,$5,$6)",
      [newId, owner, source.title, source.description, source.category, source.id],
    );
    // The self-referencing FK is checked at statement end. Bulk insert works
    // regardless of whether any particular parent precedes its descendants.
    await sql.query(
      `
      WITH copies AS MATERIALIZED (
        SELECT n.*, gen_random_uuid()::text AS copy_id FROM nodes n WHERE n.map_id=$1
      )
      INSERT INTO nodes (id, map_id, parent_id, title, description, source_url, x, y)
      SELECT child.copy_id, $2, parent.copy_id, child.title, child.description,
             child.source_url, child.x, child.y
      FROM copies child LEFT JOIN copies parent ON child.parent_id=parent.id`,
      [id, newId],
    );
    return readMap(sql, newId, owner);
  });
}
