// The strokes of an Ink sheet: their data, what an eraser touches and their undo
// stack.

/** A sample of a stroke: its place on the sheet, and the pressure from 0 to 1.
 * A mouse or a finger presses harder the slower it moves. */
export type InkPoint = [x: number, y: number, pressure: number];

export type InkColor = "ink" | "blue" | "red";

export type InkStroke = {
  color: InkColor;
  points: InkPoint[];
  /** The zoom it was written at, 1 when missing. A hand shakes less on the sheet
   * the closer it is, so less is smoothed. */
  zoom?: number;
};

export type Bounds = {
  left: number;
  top: number;
  right: number;
  bottom: number;
};

/** The smallest box around every box, or null around none. */
export const boundsAround = (all: Bounds[]): Bounds | null =>
  all.length
    ? all.reduce((a, b) => ({
        left: Math.min(a.left, b.left),
        top: Math.min(a.top, b.top),
        right: Math.max(a.right, b.right),
        bottom: Math.max(a.bottom, b.bottom),
      }))
    : null;

function distanceToSegment(
  [px, py]: readonly number[],
  [ax, ay]: InkPoint,
  [bx, by]: InkPoint,
): number {
  const dx = bx - ax;
  const dy = by - ay;
  const length = dx * dx + dy * dy;
  const along = length
    ? Math.min(1, Math.max(0, ((px! - ax) * dx + (py! - ay) * dy) / length))
    : 0;
  return Math.hypot(px! - ax - along * dx, py! - ay - along * dy);
}

/** Whether an eraser of this radius at `place` touches the stroke. */
export function touches(
  stroke: InkStroke,
  place: readonly [number, number],
  radius: number,
): boolean {
  const { points } = stroke;
  return points.some(
    (point, i) =>
      distanceToSegment(place, points[Math.max(0, i - 1)]!, point) <= radius,
  );
}

/** The undo stack of a sheet. Each state is a whole list, shared by reference. */
export function inkHistory(initial: InkStroke[]) {
  const past: InkStroke[][] = [];
  const future: InkStroke[][] = [];
  let now = initial;

  const travel = (from: InkStroke[][], to: InkStroke[][]) => {
    const next = from.pop();
    if (!next) return false;
    to.push(now);
    now = next;
    return true;
  };

  return {
    strokes: () => now,
    canUndo: () => past.length > 0,
    canRedo: () => future.length > 0,
    undo: () => travel(past, future),
    redo: () => travel(future, past),
    commit(next: InkStroke[]) {
      past.push(now);
      future.length = 0;
      now = next;
    },
  };
}
