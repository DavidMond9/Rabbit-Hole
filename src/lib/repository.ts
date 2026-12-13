import { randomUUID } from 'node:crypto';
import { getDatabase, type SqlExecutor } from './db';
import type { MapNode, MapSummary, TopicMap, TopicCategory } from './types';
import type { CreateMapInput, PatchMapInput, CreateNodeInput, PatchNodeInput } from './validation';

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}
interface MapRow {
  id: string; owner_hash: string; title: string; description: string; category: TopicCategory;
  is_public: boolean; author: string; remix_of: string | null; created_at: Date | string; updated_at: Date | string;
  node_count?: string | number;
}
interface NodeRow { id: string; parent_id: string | null; title: string; description: string; source_url: string | null; x: number; y: number; }
const iso = (value: Date | string) => new Date(value).toISOString();
function mapFields(row: MapRow, owner: string | null): Omit<TopicMap, 'nodes'> {
  return { id: row.id, title: row.title, description: row.description, category: row.category, isPublic: row.is_public,
    isOwner: !!owner && row.owner_hash === owner, author: row.author, createdAt: iso(row.created_at), updatedAt: iso(row.updated_at), remixOf: row.remix_of };
}
function nodeFields(row: NodeRow): MapNode {
  return { id: row.id, parentId: row.parent_id, title: row.title, description: row.description, sourceUrl: row.source_url, x: row.x, y: row.y };
}
async function visibleRow(sql: SqlExecutor, id: string, owner: string | null, write = false): Promise<MapRow> {
  const { rows } = await sql.query<MapRow>(`SELECT * FROM maps WHERE id=$1${write ? ' FOR UPDATE' : ''}`, [id]);
  const row = rows[0];
  if (!row || (!row.is_public && row.owner_hash !== owner)) throw new ApiError(404, 'Map not found.');
  if (write && row.owner_hash !== owner) throw new ApiError(403, 'Remix this map to make it your own.');
  return row;
}
async function readMap(sql: SqlExecutor, id: string, owner: string | null): Promise<TopicMap> {
  const row = await visibleRow(sql, id, owner);
  const { rows } = await sql.query<NodeRow>('SELECT * FROM nodes WHERE map_id=$1 ORDER BY created_at, id', [id]);
  return { ...mapFields(row, owner), nodes: rows.map(nodeFields) };
}
export async function listMaps(owner: string | null, filters: { scope?: string; q?: string; category?: string }): Promise<MapSummary[]> {
  if (filters.scope === 'mine' && !owner) return [];
  const sql = await getDatabase();
  const params: unknown[] = [];
  const where = [filters.scope === 'mine' ? `m.owner_hash=$${params.push(owner)}` : 'm.is_public=true'];
  if (filters.q) { const p = params.push(`%${filters.q.replace(/[\\%_]/g, '\\$&')}%`); where.push(`(m.title ILIKE $${p} OR m.description ILIKE $${p})`); }
  if (filters.category) where.push(`m.category=$${params.push(filters.category)}`);
  const { rows } = await sql.query<MapRow>(`SELECT m.*, (SELECT count(*) FROM nodes n WHERE n.map_id=m.id) AS node_count FROM maps m WHERE ${where.join(' AND ')} ORDER BY m.updated_at DESC, m.id LIMIT 60`, params);
  return rows.map((row) => ({ ...mapFields(row, owner), nodeCount: Number(row.node_count) }));
}
export async function getMap(id: string, owner: string | null): Promise<TopicMap> { return readMap(await getDatabase(), id, owner); }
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
export async function addNode(id: string, owner: string, data: CreateNodeInput): Promise<TopicMap> {
  const db = await getDatabase();
  return db.transaction(async (sql) => {
    await visibleRow(sql, id, owner, true);
    const current = await readMap(sql, id, owner);
    if (current.nodes.length >= 200) throw new ApiError(422, 'A map can contain up to 200 topics.');
    const parent = current.nodes.find((n) => n.id === data.parentId);
    if (!parent) throw new ApiError(400, 'The parent topic must belong to this map.');
    const siblings = current.nodes.filter((n) => n.parentId === data.parentId).length;
    const angle = siblings * 1.2 - 0.6;
    await sql.query('INSERT INTO nodes (id,map_id,parent_id,title,description,source_url,x,y) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)', [randomUUID(), id, parent.id, data.title, data.description, data.sourceUrl, data.x ?? parent.x + Math.cos(angle) * 300, data.y ?? parent.y + Math.sin(angle) * 230]);
    await sql.query('UPDATE maps SET updated_at=now() WHERE id=$1', [id]);
    return readMap(sql, id, owner);
  });
}
export async function updateNode(id: string, nodeId: string, owner: string, data: PatchNodeInput): Promise<TopicMap> {
  const db = await getDatabase();
  return db.transaction(async (sql) => {
    await visibleRow(sql, id, owner, true);
    const existing = await sql.query<NodeRow>('SELECT * FROM nodes WHERE id=$1 AND map_id=$2', [nodeId, id]);
    if (!existing.rows[0]) throw new ApiError(404, 'Topic not found.');
    const columns = { title: 'title', description: 'description', sourceUrl: 'source_url', x: 'x', y: 'y' } as const;
    const values: unknown[] = [nodeId, id];
    const assignments = Object.entries(data).map(([key, value]) => `${columns[key as keyof typeof columns]}=$${values.push(value)}`);
    await sql.query(`UPDATE nodes SET ${assignments.join(',')} WHERE id=$1 AND map_id=$2`, values);
    if (!existing.rows[0].parent_id && data.title !== undefined) await sql.query('UPDATE maps SET title=$1 WHERE id=$2', [data.title, id]);
    await sql.query('UPDATE maps SET updated_at=now() WHERE id=$1', [id]);
    return readMap(sql, id, owner);
  });
}
export async function deleteNode(id: string, nodeId: string, owner: string): Promise<TopicMap> {
  const db = await getDatabase();
  return db.transaction(async (sql) => {
    await visibleRow(sql, id, owner, true);
    const { rows } = await sql.query<NodeRow>('SELECT * FROM nodes WHERE id=$1 AND map_id=$2', [nodeId, id]);
    if (!rows[0]) throw new ApiError(404, 'Topic not found.');
    if (!rows[0].parent_id) throw new ApiError(400, 'The starting topic cannot be deleted. Delete the map instead.');
    await sql.query('DELETE FROM nodes WHERE id=$1 AND map_id=$2', [nodeId, id]);
    await sql.query('UPDATE maps SET updated_at=now() WHERE id=$1', [id]);
    return readMap(sql, id, owner);
  });
}
