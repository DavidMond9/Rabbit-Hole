import { nextPosition } from "./placement";
import { randomUUID } from "node:crypto";
import { getDatabase } from "../db";
import type { TopicMap } from "../types";
import { ApiError, readMap, visibleRow, type NodeRow } from "./access";
import type { CreateNodeInput, PatchNodeInput } from "../validation";

export async function addNode(id: string, owner: string, data: CreateNodeInput): Promise<TopicMap> {
  const db = await getDatabase();
  return db.transaction(async (sql) => {
    await visibleRow(sql, id, owner, true);
    const current = await readMap(sql, id, owner);
    if (current.nodes.length >= 200) throw new ApiError(422, "A map can contain up to 200 topics.");
    const parent = current.nodes.find((n) => n.id === data.parentId);
    if (!parent) throw new ApiError(400, "The parent topic must belong to this map.");
    const position = nextPosition(parent, current.nodes);
    await sql.query(
      "INSERT INTO nodes (id,map_id,parent_id,title,description,source_url,x,y) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)",
      [
        randomUUID(),
        id,
        parent.id,
        data.title,
        data.description,
        data.sourceUrl,
        data.x ?? position.x,
        data.y ?? position.y,
      ],
    );
    await sql.query("UPDATE maps SET updated_at=now() WHERE id=$1", [id]);
    return readMap(sql, id, owner);
  });
}
export async function updateNode(
  id: string,
  nodeId: string,
  owner: string,
  data: PatchNodeInput,
): Promise<TopicMap> {
  const db = await getDatabase();
  return db.transaction(async (sql) => {
    await visibleRow(sql, id, owner, true);
    const existing = await sql.query<NodeRow>("SELECT * FROM nodes WHERE id=$1 AND map_id=$2", [
      nodeId,
      id,
    ]);
    if (!existing.rows[0]) throw new ApiError(404, "Topic not found.");
    const columns = {
      title: "title",
      description: "description",
      sourceUrl: "source_url",
      x: "x",
      y: "y",
    } as const;
    const values: unknown[] = [nodeId, id];
    const assignments = Object.entries(data).map(
      ([key, value]) => `${columns[key as keyof typeof columns]}=$${values.push(value)}`,
    );
    await sql.query(`UPDATE nodes SET ${assignments.join(",")} WHERE id=$1 AND map_id=$2`, values);
    if (!existing.rows[0].parent_id && data.title !== undefined)
      await sql.query("UPDATE maps SET title=$1 WHERE id=$2", [data.title, id]);
    await sql.query("UPDATE maps SET updated_at=now() WHERE id=$1", [id]);
    return readMap(sql, id, owner);
  });
}
export async function deleteNode(id: string, nodeId: string, owner: string): Promise<TopicMap> {
  const db = await getDatabase();
  return db.transaction(async (sql) => {
    await visibleRow(sql, id, owner, true);
    const { rows } = await sql.query<NodeRow>("SELECT * FROM nodes WHERE id=$1 AND map_id=$2", [
      nodeId,
      id,
    ]);
    if (!rows[0]) throw new ApiError(404, "Topic not found.");
    if (!rows[0].parent_id)
      throw new ApiError(400, "The starting topic cannot be deleted. Delete the map instead.");
    await sql.query("DELETE FROM nodes WHERE id=$1 AND map_id=$2", [nodeId, id]);
    await sql.query("UPDATE maps SET updated_at=now() WHERE id=$1", [id]);
    return readMap(sql, id, owner);
  });
}
