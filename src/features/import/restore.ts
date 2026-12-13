import { randomUUID } from "node:crypto";
import { getDatabase } from "@/lib/db";
import { checkMapLimit } from "@/lib/maps/mutations";
import { readMap } from "@/lib/maps/access";
import type { Backup } from "./schema";

export async function restore(owner: string, backup: Backup) {
  const db = await getDatabase();
  return db.transaction(async (sql) => {
    await checkMapLimit(sql, owner, db.kind);
    const mapId = randomUUID();
    const ids = new Map(backup.nodes.map((node) => [node.id, randomUUID()]));
    await sql.query(
      "INSERT INTO maps(id,owner_hash,title,description,category) VALUES ($1,$2,$3,$4,$5)",
      [mapId, owner, backup.title, backup.description, backup.category],
    );
    const params: unknown[] = [mapId];
    const rows = backup.nodes.map((node) => {
      const values = [
        ids.get(node.id),
        node.parentId === null ? null : ids.get(node.parentId),
        node.title,
        node.description,
        node.sourceUrl,
        node.x,
        node.y,
      ];
      return "($1," + values.map((value) => "$" + params.push(value)).join(",") + ")";
    });
    await sql.query(
      "INSERT INTO nodes(map_id,id,parent_id,title,description,source_url,x,y) VALUES " + rows.join(","),
      params,
    );
    return readMap(sql, mapId, owner);
  });
}
