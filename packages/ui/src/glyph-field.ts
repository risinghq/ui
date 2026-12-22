// A field of glyphs drawn from smooth noise: contour lines for a backdrop, or
// clouds. It is a string built at render time, so a page ships text and no
// script. The same seed always draws the same field.

export type GlyphFieldOptions = {
  cols: number;
  rows: number;
  seed?: number;
  /** Cells across one hill of the noise. */
  scale?: number;
  /** "contour" draws level lines; "cloud" fills by height. */
  pattern?: "contour" | "cloud";
  /** Glyphs from light to heavy. The first one is the empty cell. */
  ramp?: string;
};

function hash(x: number, y: number, seed: number): number {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + seed * 1274126177;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const smooth = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Value noise in 0..1. */
function noise(x: number, y: number, seed: number): number {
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

const LEVELS = 7;

export function glyphField(options: GlyphFieldOptions): string {
  const { cols, rows, seed = 1, scale = 18, pattern = "contour" } = options;
  const ramp = Array.from(options.ramp ?? " .:-=+*#");
  const last = ramp.length - 1;
  const line = (row: number) =>
    Array.from({ length: cols }, (_, col) => {
      // A mono cell is about twice as tall as it is wide.
      const x = col / scale;
      const y = (row * 2) / scale;
      const height =
        noise(x, y, seed) * 0.7 + noise(x * 2.1, y * 2.1, seed + 7) * 0.3;
      if (pattern === "cloud") {
        const over = Math.max(0, height - 0.45) / 0.55;
        return ramp[Math.min(last, Math.ceil(over * last))];
      }
      const phase = (height * LEVELS) % 1;
      const near = 1 - Math.min(phase, 1 - phase) / 0.22;
      return near <= 0 ? ramp[0] : ramp[Math.max(1, Math.round(near * last))];
    })
      .join("")
      .trimEnd();
  return Array.from({ length: rows }, (_, row) => line(row)).join("\n");
}
