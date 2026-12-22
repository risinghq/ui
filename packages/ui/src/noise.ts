// Seeded value noise. The same seed and input always give the same value, so a
// page rendered on the server and redrawn in the browser shows the same field.

/** A number in 0..1 from integer coordinates and a seed. */
export function hash(x: number, y: number, seed: number, z = 0): number {
  let h =
    Math.imul(x, 374761393) +
    Math.imul(y, 668265263) +
    Math.imul(z, 1440670441) +
    seed * 1274126177;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const smooth = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Value noise in 0..1 over the plane. */
export function noise(x: number, y: number, seed: number): number {
  const left = Math.floor(x);
  const top = Math.floor(y);
  const tx = smooth(x - left);
  const ty = smooth(y - top);
  return mix(
    mix(hash(left, top, seed), hash(left + 1, top, seed), tx),
    mix(hash(left, top + 1, seed), hash(left + 1, top + 1, seed), tx),
    ty,
  );
}

/** Value noise in 0..1 over space; a field that changes in time uses z. */
export function noise3(x: number, y: number, z: number, seed: number): number {
  const front = Math.floor(z);
  const tz = smooth(z - front);
  const layer = (k: number) => {
    const left = Math.floor(x);
    const top = Math.floor(y);
    const tx = smooth(x - left);
    const ty = smooth(y - top);
    return mix(
      mix(hash(left, top, seed, k), hash(left + 1, top, seed, k), tx),
      mix(hash(left, top + 1, seed, k), hash(left + 1, top + 1, seed, k), tx),
      ty,
    );
  };
  return mix(layer(front), layer(front + 1), tz);
}

/** Two octaves of noise3, in 0..1. */
export function fbm3(x: number, y: number, z: number, seed: number): number {
  return (
    noise3(x, y, z, seed) * 0.65 +
    noise3(x * 2.03, y * 2.03, z * 1.7, seed + 11) * 0.35
  );
}
