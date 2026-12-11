import { describe, expect, test } from "vitest";

import {
  extract,
  keyBackground,
  rim,
  toField,
  type Field,
  type Pixels,
} from "../src/pipeline.ts";

/** A white image with a square of `color` from (x0, y0) to (x1, y1), exclusive. */
function photo(
  w: number,
  h: number,
  box: [number, number, number, number],
  color: (x: number, y: number) => number,
): Pixels {
  const data = new Uint8ClampedArray(w * h * 4).fill(255);
  for (let y = box[1]; y < box[3]; y++) {
    for (let x = box[0]; x < box[2]; x++) {
      const i = (y * w + x) * 4;
      const v = color(x, y);
      data[i] = v;
      data[i + 1] = v * 0.8;
      data[i + 2] = v * 0.7;
    }
  }
  return { data, width: w, height: h };
}

function fieldOf(
  cols: number,
  rows: number,
  cells: (x: number, y: number) => [number, number],
): Field {
  const luma = new Float32Array(cols * rows);
  const alpha = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      [luma[y * cols + x], alpha[y * cols + x]] = cells(x, y);
    }
  }
  return { cols, rows, luma, alpha };
}

describe("keyBackground", () => {
  test("clears the backdrop and keeps the subject", () => {
    const px = photo(40, 40, [10, 10, 30, 30], () => 200);
    const alpha = keyBackground(px);
    expect(alpha[0]).toBe(0);
    expect(alpha[5 * 40 + 5]).toBe(0);
    expect(alpha[20 * 40 + 20]).toBe(1);
  });

  test("works on a dark backdrop too", () => {
    const px = photo(40, 40, [10, 10, 30, 30], () => 220);
    for (let p = 0; p < 40 * 40; p++) {
      const x = p % 40;
      const y = (p / 40) | 0;
      if (x < 10 || x >= 30 || y < 10 || y >= 30)
        px.data.fill(8, p * 4, p * 4 + 3);
    }
    const alpha = keyBackground(px);
    expect(alpha[0]).toBe(0);
    expect(alpha[20 * 40 + 20]).toBe(1);
  });
});

describe("toField", () => {
  test("averages luma over the subject only", () => {
    const px = photo(40, 40, [0, 0, 20, 40], () => 100);
    const alpha = keyBackground({ ...px, data: px.data });
    // Left half is subject, right half backdrop: one cell spanning both
    // must report the subject's luma, not a blend with white.
    const field = toField(px, alpha, 1, 1);
    expect(field.alpha[0]).toBeCloseTo(0.5, 1);
    expect(field.luma[0]).toBeLessThan(0.45);
  });
});

describe("extract", () => {
  test("splits the inside cells into equal-area bands, darkest first", () => {
    const field = fieldOf(8, 1, (x) => [0.1 + x * 0.05, 1]);
    const bands = extract(field, 4);
    expect([...bands.index]).toEqual([0, 0, 1, 1, 2, 2, 3, 3]);
  });

  test("adapts to exposure: a dim subject still uses every band", () => {
    const field = fieldOf(8, 1, (x) => [0.02 + x * 0.004, 1]);
    const bands = extract(field, 4);
    expect(new Set(bands.index)).toEqual(new Set([0, 1, 2, 3]));
  });

  test("leaves cells outside the matte unassigned", () => {
    const field = fieldOf(4, 1, (x) => [0.5, x < 2 ? 1 : 0]);
    const bands = extract(field, 4);
    expect([...bands.index].slice(2)).toEqual([-1, -1]);
  });
});

describe("rim", () => {
  test("marks the inside cells nearest the lit side's edge", () => {
    // Subject covers columns 2..7 of a 10-column row.
    const field = fieldOf(10, 1, (x) => [0.5, x >= 2 && x < 8 ? 1 : 0]);
    expect([...rim(field, 2, -1)]).toEqual([0, 0, 1, 1, 0, 0, 0, 0, 0, 0]);
    expect([...rim(field, 1, 1)]).toEqual([0, 0, 0, 0, 0, 0, 0, 1, 0, 0]);
  });
});
