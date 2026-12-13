import { z } from "zod";
import { createMapSchema, createNodeSchema } from "../../lib/validation.ts";

const id = z.string().min(1).max(100);
const node = createNodeSchema.extend({
  id,
  parentId: id.nullable(),
  x: createNodeSchema.shape.x.unwrap(),
  y: createNodeSchema.shape.y.unwrap(),
});

export const backupSchema = createMapSchema
  .extend({
    version: z.literal(1),
    nodes: z.array(node).min(1).max(200),
  })
  .superRefine(({ nodes }, ctx) => {
    const roots = nodes.filter((topic) => topic.parentId === null);
    const children = new Map<string, string[]>();
    const ids = new Set(nodes.map((topic) => topic.id));
    function reject(message: string) {
      ctx.addIssue({ code: "custom", path: ["nodes"], message });
    }
    if (ids.size !== nodes.length) return reject("Duplicate topic identifiers.");
    if (roots.length !== 1) return reject("Expected one starting point.");
    for (const { id, parentId } of nodes) {
      if (parentId === null) continue;
      if (!ids.has(parentId)) return reject("A connection points outside the map.");
      const branch = children.get(parentId) ?? [];
      branch.push(id);
      children.set(parentId, branch);
    }
    // With distinct IDs and a single parent per node, cycles are unreachable from the root.
    const pending = [roots[0].id];
    let reached = 0;
    while (pending.length) {
      reached++;
      pending.push(...(children.get(pending.pop()!) ?? []));
    }
    if (reached !== nodes.length) reject("The backup contains a disconnected cycle.");
  });

export type Backup = z.infer<typeof backupSchema>;
