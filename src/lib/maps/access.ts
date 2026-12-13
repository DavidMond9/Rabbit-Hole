import type { SqlExecutor } from '../db';
import type { MapNode, TopicMap, TopicCategory } from '../types';

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}
export interface MapRow {
  id: string; owner_hash: string; title: string; description: string; category: TopicCategory;
  is_public: boolean; author: string; remix_of: string | null; created_at: Date | string; updated_at: Date | string;
  node_count?: string | number;
}
export interface NodeRow { id: string; parent_id: string | null; title: string; description: string; source_url: string | null; x: number; y: number; }
const iso = (value: Date | string) => new Date(value).toISOString();
export function mapFields(row: MapRow, owner: string | null): Omit<TopicMap, 'nodes'> {
  return { id: row.id, title: row.title, description: row.description, category: row.category, isPublic: row.is_public,
    isOwner: !!owner && row.owner_hash === owner, author: row.author, createdAt: iso(row.created_at), updatedAt: iso(row.updated_at), remixOf: row.remix_of };
}
function nodeFields(row: NodeRow): MapNode {
  return { id: row.id, parentId: row.parent_id, title: row.title, description: row.description, sourceUrl: row.source_url, x: row.x, y: row.y };
}
export async function visibleRow(sql: SqlExecutor, id: string, owner: string | null, write = false): Promise<MapRow> {
  const { rows } = await sql.query<MapRow>(`SELECT * FROM maps WHERE id=$1${write ? ' FOR UPDATE' : ''}`, [id]);
  const row = rows[0];
  if (!row || (!row.is_public && row.owner_hash !== owner)) throw new ApiError(404, 'Map not found.');
  if (write && row.owner_hash !== owner) throw new ApiError(403, 'Remix this map to make it your own.');
  return row;
}
export async function readMap(sql: SqlExecutor, id: string, owner: string | null): Promise<TopicMap> {
  const row = await visibleRow(sql, id, owner);
  const { rows } = await sql.query<NodeRow>('SELECT * FROM nodes WHERE map_id=$1 ORDER BY created_at, id', [id]);
  return { ...mapFields(row, owner), nodes: rows.map(nodeFields) };
}
