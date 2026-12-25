// The strokes of an Ink sheet: their data, their geometry and their undo stack.
// A sheet is SHEET_WIDTH units wide at any size, so a drawing keeps its layout
// when its pane is resized.

/** A sample of a stroke: its place on the sheet, and the pressure from 0 to 1. */
export type InkPoint = [x: number, y: number, pressure: number];

export type InkColor = "ink" | "blue" | "red";

export type InkStroke = {
  color: InkColor;
  points: InkPoint[];
};

export const SHEET_WIDTH = 800;
const PEN_WIDTH = 2.4;
/** A mouse has no pressure: browsers report 0.5, which draws PEN_WIDTH. */
const LIGHTEST = 0.4;

export const widthAt = (pressure: number) =>
  PEN_WIDTH * (LIGHTEST + 2 * (1 - LIGHTEST) * pressure);

export type Bounds = { top: number; bottom: number };

export function boundsOf(stroke: InkStroke): Bounds {
  let top = Infinity;
  let bottom = -Infinity;
  for (const [, y] of stroke.points) {
    top = Math.min(top, y);
    bottom = Math.max(bottom, y);
  }
  return { top: top - PEN_WIDTH, bottom: bottom + PEN_WIDTH };
}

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
