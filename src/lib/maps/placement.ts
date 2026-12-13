interface Position {
  x: number;
  y: number;
}

// Prioritize nearby vacant grid cells. Growing rings keep large sibling sets
// distinct, including after deletion or when two different parents are close.
export function nextPosition(parent: Position, occupied: Position[]): Position {
  for (let ring = 1; ring <= 32; ring++) {
    for (let step = 0; step < ring * 8; step++) {
      const side = Math.floor(step / (2 * ring));
      const t = (step % (2 * ring)) - ring;
      const [dx, dy] = [
        [ring, t],
        [-t, ring],
        [-ring, -t],
        [t, -ring],
      ][side];
      const x = parent.x + dx * 270;
      const y = parent.y + dy * 170;
      if (Math.abs(x) > 100000 || Math.abs(y) > 100000) continue;
      if (!occupied.some((point) => Math.abs(point.x - x) < 232 && Math.abs(point.y - y) < 130)) {
        return { x, y };
      }
    }
  }
  throw new Error("No available position within map bounds.");
}
