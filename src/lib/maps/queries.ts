import { getDatabase } from '../db';
import type { MapSummary, TopicMap } from '../types';
import { mapFields, readMap, type MapRow } from './access';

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
