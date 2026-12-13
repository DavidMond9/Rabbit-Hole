import { randomUUID } from 'node:crypto';
import { getDatabase, type SqlExecutor } from '../db';
import type { TopicMap } from '../types';
import { ApiError, readMap, visibleRow } from './access';
import type { CreateMapInput, PatchMapInput } from '../validation';

async function checkMapLimit(sql: SqlExecutor, owner: string, kind: 'pglite' | 'postgres') {
  // PGlite serializes transactions; shared PostgreSQL needs an owner-level lock.
  if (kind === 'postgres') await sql.query('SELECT pg_advisory_xact_lock(hashtext($1)::bigint)', [owner]);
  const { rows } = await sql.query<{ count: string }>('SELECT count(*) AS count FROM maps WHERE owner_hash=$1', [owner]);
  if (Number(rows[0].count) >= 200) throw new ApiError(429, 'This workspace has reached its 200-map limit.');
}
export async function createMap(owner: string, data: CreateMapInput): Promise<TopicMap> {
  const db = await getDatabase();
  return db.transaction(async (sql) => {
    await checkMapLimit(sql, owner, db.kind);
    const id = randomUUID();
    await sql.query('INSERT INTO maps (id,owner_hash,title,description,category) VALUES ($1,$2,$3,$4,$5)', [id, owner, data.title, data.description, data.category]);
    await sql.query('INSERT INTO nodes (id,map_id,title,description) VALUES ($1,$2,$3,$4)', [randomUUID(), id, data.title, data.description]);
    return readMap(sql, id, owner);
  });
}
export async function updateMap(id: string, owner: string, data: PatchMapInput): Promise<TopicMap> {
  const db = await getDatabase();
  return db.transaction(async (sql) => {
    await visibleRow(sql, id, owner, true);
    const values: unknown[] = [id];
    const columns = { title: 'title', description: 'description', category: 'category', isPublic: 'is_public' } as const;
    const assignments = Object.entries(data).map(([key, value]) => `${columns[key as keyof typeof columns]}=$${values.push(value)}`);
    await sql.query(`UPDATE maps SET ${assignments.join(',')}, updated_at=now() WHERE id=$1`, values);
    if (data.title !== undefined) await sql.query('UPDATE nodes SET title=$1 WHERE map_id=$2 AND parent_id IS NULL', [data.title, id]);
    return readMap(sql, id, owner);
  });
}
export async function deleteMap(id: string, owner: string): Promise<void> {
  const db = await getDatabase();
  await db.transaction(async (sql) => { await visibleRow(sql, id, owner, true); await sql.query('DELETE FROM maps WHERE id=$1', [id]); });
}
export async function remixMap(id: string, owner: string): Promise<TopicMap> {
  const db = await getDatabase();
  return db.transaction(async (sql) => {
    // Writers lock this row too, so the source and its nodes stay consistent during copying.
    await sql.query('SELECT id FROM maps WHERE id=$1 FOR SHARE', [id]);
    const source = await readMap(sql, id, owner);
    await checkMapLimit(sql, owner, db.kind);
    const newId = randomUUID();
    await sql.query('INSERT INTO maps (id,owner_hash,title,description,category,remix_of) VALUES ($1,$2,$3,$4,$5,$6)', [newId, owner, source.title, source.description, source.category, source.id]);
    const ids = new Map(source.nodes.map((node) => [node.id, randomUUID()]));
    const pending = [...source.nodes];
    const inserted = new Set<string>();
    while (pending.length) {
      const index = pending.findIndex((node) => !node.parentId || inserted.has(node.parentId));
      if (index < 0) throw new ApiError(500, 'The source map contains an invalid branch.');
      const [node] = pending.splice(index, 1);
      await sql.query('INSERT INTO nodes (id,map_id,parent_id,title,description,source_url,x,y) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)', [ids.get(node.id), newId, node.parentId ? ids.get(node.parentId) : null, node.title, node.description, node.sourceUrl, node.x, node.y]);
      inserted.add(node.id);
    }
    return readMap(sql, newId, owner);
  });
}
