import { getDatabase } from '../db';
import type { MapSummary, TopicMap } from '../types';
import { mapFields, readMap, type MapRow } from './access';

interface MapFilters {
  scope?: string;
  q?: string;
  category?: string;
  offset: number;
  limit: number;
}
export async function listMaps(owner: string | null, filters: MapFilters): Promise<{maps: MapSummary[]; hasMore: boolean}> {
  if (filters.scope === 'mine' && !owner) return { maps: [], hasMore: false };
  const sql = await getDatabase();
  const params: unknown[] = [];
  const where = [filters.scope === 'mine' ? `m.owner_hash=$${params.push(owner)}` : 'm.is_public=true'];
  if (filters.q) { const p = params.push(`%${filters.q.replace(/[\\%_]/g, '\\$&')}%`); where.push(`(m.title ILIKE $${p} OR m.description ILIKE $${p})`); }
  if (filters.category) where.push(`m.category=$${params.push(filters.category)}`);
  const pageSize = params.push(filters.limit + 1);
  const start = params.push(filters.offset);
  const { rows } = await sql.query<MapRow>(`
    SELECT m.*, (SELECT count(*) FROM nodes n WHERE n.map_id=m.id) AS node_count
    FROM maps m WHERE ${where.join(' AND ')}
    ORDER BY m.updated_at DESC, m.id LIMIT ${pageSize} OFFSET ${start}`, params);
  const maps = rows.slice(0, filters.limit)
    .map(row => ({ ...mapFields(row, owner), nodeCount: Number(row.node_count) }));
  return { maps, hasMore: rows.length > filters.limit };
}
export async function getMap(id: string, owner: string | null): Promise<TopicMap> { return readMap(await getDatabase(), id, owner); }
