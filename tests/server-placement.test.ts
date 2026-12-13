import assert from "node:assert/strict";
import test from "node:test";
const { nextPosition }: typeof import("../src/lib/maps/placement") = await import(
  new URL("../src/lib/maps/placement.ts", import.meta.url).href
);

test("a dense 200-topic map stays separated even at canvas boundaries", () => {
  for (const origin of [0, 100000, -100000]) {
    const root = { x: origin, y: -origin };
    const positions = [root];
    while (positions.length < 200) {
      const next = nextPosition(root, positions);
      assert.ok(Math.abs(next.x) <= 100000 && Math.abs(next.y) <= 100000);
      assert.ok(positions.every((p) => Math.abs(next.x - p.x) >= 220 || Math.abs(next.y - p.y) >= 120));
      positions.push(next);
    }
    const [deleted] = positions.splice(1, 1);
    assert.deepEqual(nextPosition(root, positions), deleted);
  }
});
