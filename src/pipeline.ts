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

export function luma(r: number, g: number, b: number): number {
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

function median(values: number[]): number {
  values.sort((a, b) => a - b);
  return values[values.length >> 1] ?? 0;
}

/**
 * Background removal for a photo shot on a plain backdrop. The backdrop
 * colour is the median of the border pixels; a pixel's alpha rises from 0 to
 * 1 as its colour distance from the backdrop goes from `soft[0]` to `soft[1]`.
 */
export function keyBackground(
  px: Pixels,
  soft: [number, number] = [28, 70],
): Float32Array {
  const { data, width: w, height: h } = px;
  const border: [number[], number[], number[]] = [[], [], []];
  const take = (x: number, y: number) => {
    const i = (y * w + x) * 4;
    border[0].push(data[i]);
    border[1].push(data[i + 1]);
    border[2].push(data[i + 2]);
  };
  for (let x = 0; x < w; x++) {
    take(x, 0);
    take(x, h - 1);
  }
  for (let y = 1; y < h - 1; y++) {
    take(0, y);
    take(w - 1, y);
  }
  const [br, bg, bb] = border.map(median);
  const alpha = new Float32Array(w * h);
  const span = soft[1] - soft[0];
  for (let p = 0; p < w * h; p++) {
    const i = p * 4;
    const d = Math.hypot(data[i] - br, data[i + 1] - bg, data[i + 2] - bb);
    const t = Math.min(1, Math.max(0, (d - soft[0]) / span));
    alpha[p] = t * t * (3 - 2 * t);
  }
  return alpha;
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
          const a = alpha[p];
          const i = p * 4;
          sa += a;
          sl += a * luma(data[i], data[i + 1], data[i + 2]);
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
  return sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))];
}

/**
 * The "Extract" step. AE pulls each band with hand-set black and white points;
 * here the cut points are quantiles of the cells inside the matte, so every
 * band covers the same area whatever the photo's exposure.
 *
 * `level` is the cell's brightness stretched between the 2nd and 98th
 * percentile, which the composite uses as glyph opacity.
 */
export function extract(field: Field, count: number): Bands {
  const inside: number[] = [];
  for (let c = 0; c < field.luma.length; c++) {
    if (field.alpha[c] >= INSIDE) inside.push(field.luma[c]);
  }
  inside.sort((a, b) => a - b);
  const cuts = Array.from({ length: count - 1 }, (_, i) =>
    quantile(inside, (i + 1) / count),
  );
  const lo = quantile(inside, 0.02);
  const hi = Math.max(lo + 1e-3, quantile(inside, 0.98));
  const index = new Int8Array(field.luma.length).fill(-1);
  const level = new Float32Array(field.luma.length);
  for (let c = 0; c < field.luma.length; c++) {
    if (field.alpha[c] < INSIDE) continue;
    const l = field.luma[c];
    let band = 0;
    while (band < cuts.length && l >= cuts[band]) band++;
    index[c] = band;
    level[c] = Math.min(1, Math.max(0, (l - lo) / (hi - lo)));
  }
  return { count, index, level };
}

/**
 * The blue rim: inside cells within `depth` cells of the matte edge on the
 * lit side. `dx` is -1 for light from the left, 1 for light from the right.
 */
export function rim(field: Field, depth = 1, dx = -1): Uint8Array {
  const { cols, rows, alpha } = field;
  const out = new Uint8Array(cols * rows);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      if (alpha[y * cols + x] < INSIDE) continue;
      for (let d = 1; d <= depth; d++) {
        const nx = x + dx * d;
        if (nx < 0 || nx >= cols || alpha[y * cols + nx] < INSIDE) {
          out[y * cols + x] = 1;
          break;
        }
      }
    }
  }
  return out;
}
