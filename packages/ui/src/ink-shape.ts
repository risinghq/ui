// The shape of a written line: an even, smoothed centre line with a width at
// each place, filled as one outline.
//
// The hand shakes by screen pixels, so smoothing counts in pixels at the zoom the
// stroke was written at. Widths count in sheet units, so every line on a sheet
// has the same weight.

import {
  boundsAround,
  type Bounds,
  type InkPoint,
  type InkStroke,
} from "./ink-strokes.ts";

/** A place on the centre line and half the line's width there. */
export type InkSpot = [x: number, y: number, radius: number];

const PEN_WIDTH = 2.4;
const LIGHTEST = 0.6;
/** A dot is wider than a line, or it reads as a speck. */
const DOT_GROWTH = 1.35;
const TAPER = 5;
const TIP = 0.7;

const STEP = 2;
/** How far along the line a shake is averaged out. */
const SMOOTHING = 9;
/** How many steps to each side show a corner, and how far it must turn. */
const CORNER_REACH = 4;
const CORNER_TURN = (115 * Math.PI) / 180;
/** The most a straight line bends in a shaky hand, as a share of its length. */
const STRAIGHT_BEND = 0.03;
/** A sharper turn between two spots splits the outline, so it never folds. */
const SPLIT_COSINE = Math.cos(Math.PI / 5);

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

/** How far the line turns at a place, looking a little way to each side. */
function turnAt(line: InkPoint[], i: number): number {
  const before = line[i - CORNER_REACH];
  const after = line[i + CORNER_REACH];
  if (!before || !after) return 0;

  const [x, y] = line[i]!;
  const inX = x - before[0];
  const inY = y - before[1];
  const outX = after[0] - x;
  const outY = after[1] - y;
  return Math.abs(Math.atan2(inX * outY - inY * outX, inX * outX + inY * outY));
}

/** Where the hand turned back on purpose, as at the top of a 1. */
function cornersOf(line: InkPoint[]): number[] {
  const turns = line.map((_, i) => turnAt(line, i));

  return turns.flatMap((turn, i) => {
    const near = turns.slice(
      Math.max(0, i - CORNER_REACH),
      i + CORNER_REACH + 1,
    );
    const isSharpest =
      turn === Math.max(...near) && turns.indexOf(turn, i - CORNER_REACH) === i;
    return turn > CORNER_TURN && isSharpest ? [i] : [];
  });
}

/** Averages each point with its neighbours. Past an end the line goes on
 * turned half round, which keeps the end where it is. */
function average(line: InkPoint[], weights: number[]): InkPoint[] {
  const last = line.length - 1;
  const mirror = (end: number, i: number, axis: 0 | 1 | 2) =>
    2 * line[end]![axis] -
    line[Math.min(last, Math.max(0, 2 * end - i))]![axis];
  const at = (i: number, axis: 0 | 1 | 2) =>
    i < 0
      ? mirror(0, i, axis)
      : i > last
        ? mirror(last, i, axis)
        : line[i]![axis];
  const total = weights.reduce(
    (sum, weight, k) => sum + (k ? 2 : 1) * weight,
    0,
  );

  return line.map((point, i) => {
    const sum: InkPoint = [...point];
    for (let k = 1; k < weights.length; k++)
      for (const axis of [0, 1, 2] as const)
        sum[axis] += weights[k]! * (at(i - k, axis) + at(i + k, axis));
    return [sum[0] / total, sum[1] / total, sum[2] / total];
  });
}

/** The diagonal of the smallest box around the line. */
function sizeOf(line: InkPoint[]): number {
  const across = (axis: 0 | 1) => {
    const places = line.map((point) => point[axis]);
    return Math.max(...places) - Math.min(...places);
  };
  return Math.hypot(across(0), across(1));
}

/** Takes out the shake. An average alone would also shrink every small loop, so
 * what it takes away is averaged too and given back. A small letter is smoothed
 * less than a large one, or an ε loses its middle. */
function steady(line: InkPoint[], gap: number): InkPoint[] {
  const size = (sizeOf(line) / gap) * STEP;
  const smoothing = Math.min(SMOOTHING, size / 8);
  if (smoothing < STEP / 2) return line;

  const weights = Array.from(
    { length: Math.ceil((2.5 * smoothing) / STEP) + 1 },
    (_, k) => Math.exp(-((k * STEP) ** 2) / (2 * smoothing ** 2)),
  );
  const once = average(line, weights);
  const twice = average(once, weights);
  return line.map((point, i) => {
    if (i === 0 || i === line.length - 1) return point;
    const giveBack = (axis: 0 | 1 | 2) => 2 * once[i]![axis] - twice[i]![axis];
    return [giveBack(0), giveBack(1), giveBack(2)];
  });
}

/** Lays a piece that was meant to be straight on its ruler, such as the bar of a
 * fraction. The pull fades as the bend grows, so a line never jumps. */
function straighten(line: InkPoint[]): InkPoint[] {
  const from = line[0]!;
  const to = line.at(-1)!;
  const width = distance(from, to);
  if (!width) return line;

  const dx = (to[0] - from[0]) / width;
  const dy = (to[1] - from[1]) / width;
  const offsets = line.map(([x, y]) => (x - from[0]) * dy - (y - from[1]) * dx);
  const bend = Math.max(...offsets.map(Math.abs));
  const allowed = width * STRAIGHT_BEND;
  const pull = Math.min(1, Math.max(0, 2 - bend / allowed));

  return line.map(([x, y, pressure], i) => [
    x - offsets[i]! * dy * pull,
    y + offsets[i]! * dx * pull,
    pressure,
  ]);
}

/** Steadies each piece between two corners by itself, so corners stay sharp. */
function smooth(line: InkPoint[], gap: number): InkPoint[] {
  const ends = [...cornersOf(line), line.length - 1];
  let start = 0;

  const pieces = ends.map((end) => {
    const piece = straighten(steady(line.slice(start, end + 1), gap));
    start = end;
    return piece;
  });
  return pieces.flatMap((piece, i) => (i ? piece.slice(1) : piece));
}

/** The middle of the written line, or one spot for a dot. */
export function centreLine({ points, zoom = 1 }: InkStroke): InkSpot[] {
  const step = STEP / zoom;
  const even = spaceEvenly(curveThrough(points, step), step);
  const last = even.length - 1;
  const gap = distance(even[0]!, even[1]!);

  if (last === 1 && gap < step) {
    const [x, y, pressure] = points[0]!;
    return [[x, y, radiusAt(pressure) * DOT_GROWTH]];
  }

  const taper = Math.min(TAPER, (last * gap) / 6);
  return smooth(even, gap).map(([x, y, pressure], i) => {
    const toTip = Math.min(1, (Math.min(i, last - i) * gap) / taper);
    const share = TIP + (1 - TIP) * toTip * (2 - toTip);
    return [x, y, radiusAt(pressure) * share];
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
