export interface Point {
  x: number;
  y: number;
}
interface Frame {
  width: number;
  height: number;
}
interface PositionedTopic extends Point {
  parentId: string | null;
}

export function fitViewport(nodes: PositionedTopic[], frame: Frame) {
  const root = nodes.find((node) => !node.parentId) ?? nodes[0];
  if (!root || frame.width <= 0 || frame.height <= 0) return { zoom: 1, offset: { x: 0, y: 0 } };
  const xs = nodes.map((node) => node.x - root.x);
  const ys = nodes.map((node) => node.y - root.y);
  const left = Math.min(...xs) - 128;
  const right = Math.max(...xs) + 128;
  const top = Math.min(...ys) - 85;
  const bottom = Math.max(...ys) + 85;
  // Leave the map heading and the bottom toolbar clear.
  const header = Math.min(frame.height * 0.33, 150);
  const footer = Math.min(frame.height * 0.18, 75);
  const zoom = Math.min(
    1,
    (frame.width * 0.93) / (right - left),
    (frame.height - header - footer) / (bottom - top),
  );
  return {
    zoom,
    offset: { x: (-(left + right) * zoom) / 2, y: (header - footer - (top + bottom) * zoom) / 2 },
  };
}

export function centerViewport(topic: Point, root: Point, currentZoom: number) {
  const zoom = Math.max(0.9, currentZoom);
  return { zoom, offset: { x: (root.x - topic.x) * zoom, y: (root.y - topic.y) * zoom } };
}
