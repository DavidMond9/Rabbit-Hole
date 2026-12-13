import type { SqlExecutor } from "../db";
import type { MapNode, TopicMap, TopicCategory } from "../types";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export interface MapRow {
  id: string;
  owner_hash: string;
  title: string;
  description: string;
  category: TopicCategory;
  is_public: boolean;
  author: string;
  remix_of: string | null;
  created_at: Date | string;
  updated_at: Date | string;
  node_count?: string | number;
}
export interface NodeRow {
  id: string;
  parent_id: string | null;
  title: string;
  description: string;
  source_url: string | null;
  x: number;
  y: number;
}
const iso = (value: Date | string) => new Date(value).toISOString();
export function mapFields(row: MapRow, owner: string | null): Omit<TopicMap, "nodes"> {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category,
    isPublic: row.is_public,
    isOwner: !!owner && row.owner_hash === owner,
    author: row.author,
    createdAt: iso(row.created_at),
    updatedAt: iso(row.updated_at),
    remixOf: row.remix_of,
  };
}
function nodeFields(row: NodeRow): MapNode {
  return {
    id: row.id,
    parentId: row.parent_id,
    title: row.title,
    description: row.description,
    sourceUrl: row.source_url,
    x: row.x,
    y: row.y,
  };
}
export async function visibleRow(
  sql: SqlExecutor,
  id: string,
  owner: string | null,
  write: true | "share",
): Promise<MapRow> {
  const { rows } = await sql.query<MapRow>(
    `SELECT * FROM maps WHERE id=$1${write === true ? " FOR UPDATE" : " FOR SHARE"}`,
    [id],
  );
  const row = rows[0];
  if (!row || (!row.is_public && row.owner_hash !== owner)) throw new ApiError(404, "Map not found.");
  if (write === true && row.owner_hash !== owner)
    throw new ApiError(403, "Remix this map to make it your own.");
  return row;
}
export async function readMap(sql: SqlExecutor, id: string, owner: string | null): Promise<TopicMap> {
  // Authorization and contents must come from the same MVCC snapshot, even if an
  // owner unpublishes the map and adds private branches during a public read.
  const { rows } = await sql.query<MapRow & { topics: NodeRow[] }>(
    `
    SELECT m.*, (
      SELECT json_agg(n ORDER BY n.parent_id IS NOT NULL, n.created_at, n.id)
      FROM nodes n WHERE n.map_id=m.id
    ) AS topics
    FROM maps m WHERE m.id=$1 AND (m.is_public OR m.owner_hash=$2)`,
    [id, owner],
  );
  const row = rows[0];
  if (!row) throw new ApiError(404, "Map not found.");
  return { ...mapFields(row, owner), nodes: row.topics.map(nodeFields) };
}
