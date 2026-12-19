// Cuts a solid with level planes. Each cut is traced by marching squares into
// closed loops that keep the solid on one side, so a hole is a loop of its own
// and an even-odd fill leaves it open.

/**
 * A solid inside the cube from -1 to 1: negative inside, positive outside, in
 * roughly the distance to the surface. y points up and z towards the viewer.
 */
export type Solid = (x: number, y: number, z: number) => number;

/** A closed line at one height, as x, z, x, z, … */
export type Loop = Float32Array;

/** Cells along each side of a cut. */
const GRID = 112;
/** The grid reaches past the cube, so a loop always closes. */
const REACH = 1.04;
const SIDE = GRID + 1;
const STEP = (2 * REACH) / GRID;

const B = 0;
const R = 1;
const T = 2;
const L = 3;

/** From edge to edge of a cell, by which corners are inside (a, b, c, d). */
const TURNS: readonly (readonly number[])[] = [
  [],
  [B, L],
  [R, B],
  [R, L],
  [T, R],
  [B, L, T, R],
  [T, B],
  [T, L],
  [L, T],
  [B, T],
  [R, B, L, T],
  [R, T],
  [L, R],
  [B, R],
  [L, B],
  [],
];

const field = new Float32Array(SIDE * SIDE);
const next = new Int32Array(SIDE * SIDE * 2);

/** The grid edge on side `e` of cell i, j: two per vertex, across then up. */
function edge(i: number, j: number, e: number) {
  if (e === B) return (j * SIDE + i) * 2;
  if (e === T) return ((j + 1) * SIDE + i) * 2;
  if (e === L) return (j * SIDE + i) * 2 + 1;
  return (j * SIDE + i + 1) * 2 + 1;
}

/** Where the surface crosses a grid edge. */
function crossing(id: number): [number, number] {
  const v = id >> 1;
  const up = id & 1;
  const from = field[v] as number;
  const to = field[v + (up ? SIDE : 1)] as number;
  const t = from / (from - to);
  const x = v % SIDE;
  const z = Math.floor(v / SIDE);
  return [(x + (up ? 0 : t)) * STEP - REACH, (z + (up ? t : 0)) * STEP - REACH];
}

/** The loops where the plane at height `y` cuts `solid`. */
export function cut(solid: Solid, y: number): Loop[] {
  for (let j = 0; j < SIDE; j++) {
    for (let i = 0; i < SIDE; i++) {
      const rim = i === 0 || j === 0 || i === GRID || j === GRID;
      field[j * SIDE + i] = rim
        ? REACH
        : solid(i * STEP - REACH, y, j * STEP - REACH);
    }
  }

  next.fill(-1);
  const starts: number[] = [];
  for (let j = 0; j < GRID; j++) {
    for (let i = 0; i < GRID; i++) {
      const v = j * SIDE + i;
      const inside =
        (+((field[v] as number) < 0) << 0) |
        (+((field[v + 1] as number) < 0) << 1) |
        (+((field[v + SIDE + 1] as number) < 0) << 2) |
        (+((field[v + SIDE] as number) < 0) << 3);
      const turns = TURNS[inside] as readonly number[];
      for (let k = 0; k < turns.length; k += 2) {
        const from = edge(i, j, turns[k] as number);
        next[from] = edge(i, j, turns[k + 1] as number);
        starts.push(from);
      }
    }
  }

  const loops: Loop[] = [];
  for (const start of starts) {
    if (next[start] === -1) continue;
    const points: number[] = [];
    let at = start;
    while (at !== -1 && next[at] !== -1) {
      points.push(...crossing(at));
      const after = next[at] as number;
      next[at] = -1;
      at = after;
    }
    loops.push(Float32Array.from(points));
  }
  return loops;
}
