import assert from "node:assert/strict";
import test from "node:test";
import { fitViewport, centerViewport } from "../src/features/editor/viewport.ts";

test("fits a graph wider than the default zoom range with a translated root", () => {
  const root = { x: 50, y: -25, parentId: null };
  const distant = { x: 3500, y: 2000, parentId: "root" };
  const frame = { width: 350, height: 420 };
  const { zoom, offset } = fitViewport([distant, root], frame);
  assert.ok(zoom > 0 && zoom < 0.25);
  for (const node of [root, distant]) {
    const x = frame.width / 2 + offset.x + (node.x - root.x) * zoom;
    const y = frame.height / 2 + offset.y + (node.y - root.y) * zoom;
    assert.ok(x >= 128 * zoom && x <= frame.width - 128 * zoom);
    assert.ok(y >= 135 && y < frame.height - 70);
  }
});

test("a single root stays at reading scale", () => {
  const view = fitViewport([{ x: 40, y: -5, parentId: null }], { width: 1150, height: 740 });
  assert.equal(view.zoom, 1);
  assert.equal(view.offset.x + 0, 0);
});

test("jumping to a topic keeps an existing close-up and corrects for root translation", () => {
  const topic = { x: -90, y: 60 };
  const root = { x: 10, y: 40 };
  const view = centerViewport(topic, root, 1.5);
  assert.deepEqual(view, { zoom: 1.5, offset: { x: 150, y: -30 } });
  assert.equal(centerViewport(topic, root, 0.1).zoom, 0.9);
});
