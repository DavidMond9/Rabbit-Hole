import { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";
import test from "node:test";
import assert from "node:assert/strict";

test("upgrading a populated schema enforces map-local cascades", async (t) => {
  const db = new PGlite();
  t.after(() => db.close());
  const apply = async (name: string) => db.exec(await readFile("migrations/" + name, "utf8"));
  await apply("001_init.sql");
  await db.exec(`INSERT INTO maps(id,owner_hash,title,category)
    VALUES ('a','workspace','A','Ideas'), ('b','workspace','B','Science');
    INSERT INTO nodes(id,map_id,parent_id,title)
    VALUES ('rootA','a',NULL,'A'), ('rootB','b',NULL,'B'), ('child','a','rootA','Child');`);
  await apply("002_branch_integrity.sql");
  await assert.rejects(db.query("UPDATE nodes SET parent_id='rootB' WHERE id='child'"), {
    code: "23503",
  });
  await assert.rejects(db.query("UPDATE nodes SET parent_id='child' WHERE id='child'"), {
    code: "23514",
  });
  await db.query("DELETE FROM maps WHERE id='a'");
  assert.deepEqual((await db.query("SELECT id FROM nodes")).rows, [{ id: "rootB" }]);
});
