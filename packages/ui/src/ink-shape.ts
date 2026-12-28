// The shape of a written line: an even, smoothed centre line with a width at
// each place, filled as one outline.
//
// Lengths here are screen pixels at the zoom the stroke was written at, since
// the hand shakes by pixels and not by sheet units.

import {
  boundsAround,
  type Bounds,
  type InkPoint,
  type InkStroke,
} from "./ink-strokes.ts";

/** A place on the centre line and half the line's width there. */
export type InkSpot = [x: number, y: number, radius: number];

const PEN_WIDTH = 2.4;
const LIGHTEST = 0.4;
/** A dot is wider than a line, or it reads as a speck. */
const DOT_GROWTH = 1.35;

const STEP = 2;
/** How far along the line a shake is averaged out. */
const SMOOTHING = 4.5;
const TAPER = 7;
const TIP = 0.5;
/** A sharper turn between two spots splits the outline, so it never folds. */
const SPLIT_COSINE = Math.cos(Math.PI / 5);

const WEIGHTS = Array.from(
  { length: Math.ceil((2.5 * SMOOTHING) / STEP) + 1 },
  (_, i) => Math.exp(-((i * STEP) ** 2) / (2 * SMOOTHING ** 2)),
);

const radiusAt = (pressure: number) =>
  (PEN_WIDTH / 2) * (LIGHTEST + 2 * (1 - LIGHTEST) * pressure);

const distance = (a: readonly number[], b: readonly number[]) =>
  Math.hypot(b[0]! - a[0]!, b[1]! - a[1]!);

const mix = (a: InkPoint, b: InkPoint, t: number): InkPoint => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

/** The direction of a centripetal Catmull-Rom curve at `at`, over `span`. */
function tangent(
  before: InkPoint,
  at: InkPoint,
  after: InkPoint,
  span: number,
): [number, number] {
  const back = Math.sqrt(distance(before, at));
  const ahead = Math.sqrt(distance(at, after));
  if (!back || !ahead) return [after[0] - before[0], after[1] - before[1]];

  const along = (axis: 0 | 1) =>
    span *
    ((at[axis] - before[axis]) / back -
      (after[axis] - before[axis]) / (back + ahead) +
      (after[axis] - at[axis]) / ahead);
  return [along(0), along(1)];
}

/** Joins samples with a curve, so a fast hand leaves no straight pieces. */
function curveThrough(points: InkPoint[], step: number): InkPoint[] {
  const curve = [points[0]!];

  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!;
    const b = points[i]!;
    const length = distance(a, b);
    const span = Math.sqrt(length);
    const leave = tangent(points[i - 2] ?? a, a, b, span);
    const arrive = tangent(a, b, points[i + 1] ?? b, span);

    const pieces = Math.max(1, Math.ceil(length / step));
    for (let piece = 1; piece <= pieces; piece++) {
      const t = piece / pieces;
      const bend = (axis: 0 | 1) =>
        (2 * t ** 3 - 3 * t ** 2 + 1) * a[axis] +
        (t ** 3 - 2 * t ** 2 + t) * leave[axis] +
        (3 * t ** 2 - 2 * t ** 3) * b[axis] +
        (t ** 3 - t ** 2) * arrive[axis];
      curve.push([bend(0), bend(1), mix(a, b, t)[2]]);
    }
  }
  return curve;
}

/** Places points at equal distances along the line, with both ends kept. */
function spaceEvenly(line: InkPoint[], step: number): InkPoint[] {
  const total = line.reduce(
    (sum, point, i) => (i ? sum + distance(line[i - 1]!, point) : 0),
    0,
  );
  const count = Math.max(1, Math.round(total / step));
  const gap = total / count;

  const even = [line[0]!];
  let passed = 0;
  for (let i = 1; i < line.length && even.length < count; i++) {
    const length = distance(line[i - 1]!, line[i]!);
    while (even.length < count && even.length * gap <= passed + length) {
      const along = length ? (even.length * gap - passed) / length : 0;
      even.push(mix(line[i - 1]!, line[i]!, along));
    }
    passed += length;
  }
  even.push(line.at(-1)!);
  return even;
}

/** Averages each point with as many neighbours on one side as on the other, so
 * the ends stay under the hand. */
function smooth(line: InkPoint[]): InkPoint[] {
  return line.map((point, i) => {
    const reach = Math.min(i, line.length - 1 - i, WEIGHTS.length - 1);
    const sum: InkPoint = [...point];
    let weight = 1;
    for (let k = 1; k <= reach; k++) {
      const share = WEIGHTS[k]!;
      weight += 2 * share;
      for (const axis of [0, 1, 2] as const)
        sum[axis] += share * (line[i - k]![axis] + line[i + k]![axis]);
    }
    return [sum[0] / weight, sum[1] / weight, sum[2] / weight];
  });
}

/** The middle of the written line, or one spot for a dot. */
export function centreLine({ points, zoom = 1 }: InkStroke): InkSpot[] {
  const step = STEP / zoom;
  const even = spaceEvenly(curveThrough(points, step), step);
  const last = even.length - 1;
  const gap = distance(even[0]!, even[1]!) * zoom;

  if (last === 1 && gap < STEP) {
    const [x, y, pressure] = points[0]!;
    return [[x, y, (radiusAt(pressure) * DOT_GROWTH) / zoom]];
  }

  return smooth(even).map(([x, y, pressure], i) => {
    const toTip = Math.min(1, (Math.min(i, last - i) * gap) / TAPER);
    const taper = TIP + (1 - TIP) * toTip * (2 - toTip);
    return [x, y, (radiusAt(pressure) * taper) / zoom];
  });
}

/** Fills to the look of the line. Every part of the path turns the same way, so
 * a line that crosses itself has no hole. */
export function pathOf(line: InkSpot[]): Path2D {
  const path = new Path2D();
  const addDot = ([x, y, radius]: InkSpot) => {
    path.moveTo(x + radius, y);
    path.arc(x, y, radius, 0, 2 * Math.PI, true);
  };

  addDot(line[0]!);
  if (line.length === 1) return path;
  addDot(line.at(-1)!);

  const directions = line.slice(1).map((spot, i) => {
    const from = line[i]!;
    const length = distance(from, spot) || 1;
    return [(spot[0] - from[0]) / length, (spot[1] - from[1]) / length];
  });

  let left: [number, number][] = [];
  let right: [number, number][] = [];
  const addSides = ([x, y, radius]: InkSpot, dx: number, dy: number) => {
    const length = Math.hypot(dx, dy) || 1;
    const across = [(-dy / length) * radius, (dx / length) * radius] as const;
    left.push([x + across[0], y + across[1]]);
    right.push([x - across[0], y - across[1]]);
  };
  const closeOutline = () => {
    const corners = [...left, ...right.reverse()];
    corners.forEach(([x, y], i) => (i ? path.lineTo(x, y) : path.moveTo(x, y)));
    path.closePath();
    left = [];
    right = [];
  };

  line.forEach((spot, i) => {
    const [inX, inY] = (directions[i - 1] ?? directions[i])!;
    const [outX, outY] = (directions[i] ?? directions[i - 1])!;
    const isSharp = inX! * outX! + inY! * outY! < SPLIT_COSINE;
    if (!isSharp) return addSides(spot, inX! + outX!, inY! + outY!);

    addSides(spot, inX!, inY!);
    closeOutline();
    addDot(spot);
    addSides(spot, outX!, outY!);
  });
  closeOutline();
  return path;
}

/** Makes each stroke's outline once, since a written stroke never changes. */
export function inkShapes() {
  const made = new WeakMap<InkStroke, { path: Path2D; bounds: Bounds }>();

  return (stroke: InkStroke) => {
    const known = made.get(stroke);
    if (known) return known;

    const line = centreLine(stroke);
    const spots = line.map(([x, y, radius]) => ({
      left: x - radius,
      top: y - radius,
      right: x + radius,
      bottom: y + radius,
    }));
    const shape = { path: pathOf(line), bounds: boundsAround(spots)! };
    made.set(stroke, shape);
    return shape;
  };
}
