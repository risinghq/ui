// The After Effects breakdown as plain functions over pixel and cell arrays.
// Nothing here touches the DOM, so every stage can be tested and drawn alone.

export type Pixels = { data: Uint8ClampedArray; width: number; height: number };

/** One value per grid cell, row-major. Luma and alpha are 0..1. */
export type Field = {
  cols: number;
  rows: number;
  luma: Float32Array;
  alpha: Float32Array;
};

/** Band index per cell: 0 is the darkest band, -1 is outside the matte. */
export type Bands = { count: number; index: Int8Array; level: Float32Array };

const INSIDE = 0.5;
const CHANNELS = [0, 1, 2] as const;

export function luma(r: number, g: number, b: number): number {
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

function median(values: number[]): number {
  const sorted = values.toSorted((a, b) => a - b);
  return sorted[sorted.length >> 1] ?? 0;
}

/**
 * Background removal for a photo shot on a plain backdrop, which may darken
 * across the frame. Each border side gets a smooth colour fit, and a Coons
 * patch blends the four into the backdrop's colour at every pixel. A pixel's
 * alpha rises from 0 to 1 as its distance from that colour goes from
 * `soft[0]` to `soft[1]`. The backdrop must show along most of every side.
 */
export function keyBackground(
  px: Pixels,
  soft: [number, number] = [28, 70],
): Float32Array {
  const { data, width: w, height: h } = px;
  const at = (x: number, y: number): Rgb => {
    const i = (y * w + x) * 4;
    return [data[i]!, data[i + 1]!, data[i + 2]!];
  };
  const line = (n: number, pick: (k: number) => Rgb) =>
    sideFit(Array.from({ length: n }, (_, k) => pick(k)));
  const top = line(w, (x) => at(x, 0));
  const bottom = line(w, (x) => at(x, h - 1));
  const left = line(h, (y) => at(0, y));
  const right = line(h, (y) => at(w - 1, y));
  // Each corner lies on two sides; their fits differ slightly, so average.
  const corner = (a: Rgb, b: Rgb): Rgb => [
    (a[0] + b[0]) / 2,
    (a[1] + b[1]) / 2,
    (a[2] + b[2]) / 2,
  ];
  const c00 = corner(top(0), left(0));
  const c10 = corner(top(1), right(0));
  const c01 = corner(bottom(0), left(1));
  const c11 = corner(bottom(1), right(1));

  const alpha = new Float32Array(w * h);
  const span = soft[1] - soft[0];
  for (let y = 0; y < h; y++) {
    const v = h > 1 ? y / (h - 1) : 0;
    const l = left(v);
    const r = right(v);
    for (let x = 0; x < w; x++) {
      const u = w > 1 ? x / (w - 1) : 0;
      const t = top(u);
      const b = bottom(u);
      const i = (y * w + x) * 4;
      let d2 = 0;
      for (const c of CHANNELS) {
        // Coons patch: blend the four sides, minus the doubly counted corners.
        const back =
          (1 - v) * t[c] +
          v * b[c] +
          (1 - u) * l[c] +
          u * r[c] -
          ((1 - u) * (1 - v) * c00[c] +
            u * (1 - v) * c10[c] +
            (1 - u) * v * c01[c] +
            u * v * c11[c]);
        d2 += (data[i + c]! - back) ** 2;
      }
      const k = Math.min(1, Math.max(0, (Math.sqrt(d2) - soft[0]) / span));
      alpha[y * w + x] = k * k * (3 - 2 * k);
    }
  }
  fillHoles(alpha, w, h);
  return alpha;
}

/**
 * Sets to 1 every backdrop-like pixel the border cannot reach. Shaded skin
 * can match the grey backdrop, which would punch holes in the palm; a subject
 * on a plain backdrop has no real holes, only gaps open to the edge. The flood
 * keeps `seal` pixels away from the subject, so a crease that runs out to the
 * outline does not count as a gap, then grows the outside back by as much.
 */
function fillHoles(alpha: Float32Array, w: number, h: number, seal = 3) {
  const subject = new Uint8Array(w * h);
  for (let p = 0; p < w * h; p++) subject[p] = alpha[p]! >= 0.5 ? 1 : 0;
  const near = dilate(subject, w, h, seal);
  const open = (p: number) => !near[p];
  const outside = new Uint8Array(w * h);
  const stack: number[] = [];
  const seed = (p: number) => {
    if (!outside[p] && open(p)) {
      outside[p] = 1;
      stack.push(p);
    }
  };
  // Where the subject leaves the frame, the stretch of edge between its
  // outermost pixels is its cross-section, not backdrop, so it seeds nothing.
  const edge = (n: number, index: (k: number) => number) => {
    let first = n;
    let last = -1;
    for (let k = 0; k < n; k++) {
      if (subject[index(k)]) {
        first = Math.min(first, k);
        last = k;
      }
    }
    for (let k = 0; k < n; k++) if (k < first || k > last) seed(index(k));
  };
  edge(w, (x) => x);
  edge(w, (x) => (h - 1) * w + x);
  edge(h, (y) => y * w);
  edge(h, (y) => y * w + w - 1);
  while (stack.length) {
    const p = stack.pop() as number;
    const x = p % w;
    if (x > 0) seed(p - 1);
    if (x < w - 1) seed(p + 1);
    if (p >= w) seed(p - w);
    if (p < (h - 1) * w) seed(p + w);
  }
  const reach = dilate(outside, w, h, seal);
  for (let p = 0; p < w * h; p++) if (!reach[p]) alpha[p] = 1;
}

/** Square dilation by `r` pixels, as a row pass then a column pass. */
function dilate(mask: Uint8Array, w: number, h: number, r: number): Uint8Array {
  const rows = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!mask[y * w + x]) continue;
      for (let k = Math.max(0, x - r); k <= Math.min(w - 1, x + r); k++)
        rows[y * w + k] = 1;
    }
  }
  const out = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!rows[y * w + x]) continue;
      for (let k = Math.max(0, y - r); k <= Math.min(h - 1, y + r); k++)
        out[k * w + x] = 1;
    }
  }
  return out;
}

type Rgb = [number, number, number];
type Row = [number, number, number];
type Matrix = [Row, Row, Row];

/**
 * Fits a quadratic per channel to the colours along one border side, then
 * refits without the samples far from it, where the subject crosses the edge.
 * Returns the backdrop colour at a position from 0 to 1 along the side.
 */
function sideFit(samples: Rgb[]): (t: number) => Rgb {
  const n = samples.length;
  const ts = samples.map((_, k) => (n > 1 ? k / (n - 1) : 0));
  // Start from the median colour: a least-squares start would bend toward the
  // subject and then keep it through the trim.
  const flat = CHANNELS.map((c) => median(samples.map((s) => s[c]))) as Rgb;
  let fit = (_t: number): Rgb => flat;
  let keep: boolean[];
  const residual = (k: number) => {
    const f = fit(ts[k]!);
    const s = samples[k]!;
    return Math.hypot(s[0] - f[0], s[1] - f[1], s[2] - f[2]);
  };
  for (let round = 0; round < 3; round++) {
    const res = samples.map((_, k) => residual(k));
    const limit = Math.max(6, 2.5 * median(res));
    keep = res.map((r) => r <= limit);
    fit = fitQuadratic(ts, samples, keep);
  }
  return fit;
}

/** Least squares c0 + c1·t + c2·t² per channel over the kept samples. */
function fitQuadratic(
  ts: number[],
  samples: Rgb[],
  keep: boolean[],
): (t: number) => Rgb {
  /** The sums of t^0 to t^4. */
  const m: [number, number, number, number, number] = [0, 0, 0, 0, 0];
  const rhs: [Row, Row, Row] = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  for (let k = 0; k < ts.length; k++) {
    if (!keep[k]) continue;
    const t = ts[k]!;
    const sample = samples[k]!;
    let p = 1;
    for (let e = 0; e < 5; e++, p *= t) m[e]! += p;
    for (const c of CHANNELS) {
      rhs[c][0] += sample[c];
      rhs[c][1] += sample[c] * t;
      rhs[c][2] += sample[c] * t * t;
    }
  }
  const a: Matrix = [
    [m[0], m[1], m[2]],
    [m[1], m[2], m[3]],
    [m[2], m[3], m[4]],
  ];
  const coef = rhs.map((b) => solve3(a, b));
  return (t) => coef.map(([c0, c1, c2]) => c0 + c1 * t + c2 * t * t) as Rgb;
}

/** Solves a 3x3 system by Cramer's rule; a singular one falls back to the mean. */
function solve3(a: Matrix, b: Row): Row {
  const det = (m: Matrix) =>
    m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
    m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
    m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  const d = det(a);
  if (Math.abs(d) < 1e-9) return [a[0][0] ? b[0] / a[0][0] : 0, 0, 0];
  const col = (j: number) =>
    det(a.map((row, i) => row.map((v, k) => (k === j ? b[i]! : v))) as Matrix);
  return [col(0) / d, col(1) / d, col(2) / d];
}

/** Average luma and alpha over each cell. Luma is weighted by alpha. */
export function toField(
  px: Pixels,
  alpha: Float32Array,
  cols: number,
  rows: number,
): Field {
  const { data, width: w, height: h } = px;
  const cellLuma = new Float32Array(cols * rows);
  const cellAlpha = new Float32Array(cols * rows);
  for (let cy = 0; cy < rows; cy++) {
    const y0 = Math.floor((cy * h) / rows);
    const y1 = Math.max(y0 + 1, Math.floor(((cy + 1) * h) / rows));
    for (let cx = 0; cx < cols; cx++) {
      const x0 = Math.floor((cx * w) / cols);
      const x1 = Math.max(x0 + 1, Math.floor(((cx + 1) * w) / cols));
      let sa = 0;
      let sl = 0;
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          const p = y * w + x;
          const a = alpha[p]!;
          const i = p * 4;
          sa += a;
          sl += a * luma(data[i]!, data[i + 1]!, data[i + 2]!);
        }
      }
      const c = cy * cols + cx;
      cellAlpha[c] = sa / ((y1 - y0) * (x1 - x0));
      cellLuma[c] = sa > 0 ? sl / sa : 0;
    }
  }
  return { cols, rows, luma: cellLuma, alpha: cellAlpha };
}

function quantile(sorted: number[], q: number): number {
  if (sorted.length === 0) return 0;
  return sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))]!;
}

/**
 * The "Extract" step. AE pulls each band with hand-set black and white points;
 * here the cut points are quantiles of the cells inside the matte, so the
 * bands keep their shares of the subject whatever the photo's exposure.
 * Band `i` gets a share proportional to 2^i: with four bands the brightest
 * covers about half the subject, which is why the hand reads as dots.
 *
 * `level` is the cell's brightness stretched between the 2nd and 98th
 * percentile, which the composite uses as glyph opacity.
 */
export function extract(field: Field, count: number): Bands {
  const inside: number[] = [];
  for (let c = 0; c < field.luma.length; c++) {
    if (field.alpha[c]! >= INSIDE) inside.push(field.luma[c]!);
  }
  inside.sort((a, b) => a - b);
  const total = 2 ** count - 1;
  const cuts = Array.from({ length: count - 1 }, (_, i) =>
    quantile(inside, (2 ** (i + 1) - 1) / total),
  );
  const lo = quantile(inside, 0.02);
  const hi = Math.max(lo + 1e-3, quantile(inside, 0.98));
  const index = new Int8Array(field.luma.length).fill(-1);
  const level = new Float32Array(field.luma.length);
  for (let c = 0; c < field.luma.length; c++) {
    if (field.alpha[c]! < INSIDE) continue;
    const l = field.luma[c]!;
    let band = 0;
    while (band < cuts.length && l >= cuts[band]!) band++;
    index[c] = band;
    level[c] = Math.min(1, Math.max(0, (l - lo) / (hi - lo)));
  }
  return { count, index, level };
}

/**
 * The blue rim: inside cells within `depth` cells of the matte edge on the
 * lit side, counted along the row. `dx` is -1 for light from the left, 1 for
 * light from the right. A row's run of inside cells shorter than `minRun`
 * gets no rim, which keeps it on the arm and palm and off the fingers.
 * The value is the distance from the edge, 1 for the outermost cell.
 */
export function rim(field: Field, depth = 2, dx = -1, minRun = 6): Uint8Array {
  const { cols, rows, alpha } = field;
  const out = new Uint8Array(cols * rows);
  const inside = (x: number, y: number) =>
    x < cols && alpha[y * cols + x]! >= INSIDE;
  for (let y = 0; y < rows; y++) {
    let x = 0;
    while (x < cols) {
      if (!inside(x, y)) {
        x++;
        continue;
      }
      let end = x;
      while (inside(end, y)) end++;
      if (end - x >= minRun) {
        for (let d = 0; d < Math.min(depth, end - x); d++) {
          out[y * cols + (dx < 0 ? x + d : end - 1 - d)] = d + 1;
        }
      }
      x = end;
    }
  }
  return out;
}
