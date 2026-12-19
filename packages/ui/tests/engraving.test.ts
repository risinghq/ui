import { expect, test } from "vitest";

import { cut, type Solid } from "../src/engraving/contour.ts";

const area = (loop: Float32Array) => {
  let sum = 0;
  for (let i = 0; i < loop.length; i += 2) {
    const j = (i + 2) % loop.length;
    sum += loop[i]! * loop[j + 1]! - loop[j]! * loop[i + 1]!;
  }
  return Math.abs(sum) / 2;
};

test("a cut traces each edge of the solid as one closed loop", () => {
  const tube: Solid = (x, y, z) =>
    Math.max(Math.abs(Math.hypot(x, z) - 0.6) - 0.2, Math.abs(y) - 0.5);

  const areas = cut(tube, 0).map(area);
  areas.sort((a, b) => a - b);
  expect(areas).toHaveLength(2);
  expect(areas[0]).toBeCloseTo(Math.PI * 0.4 ** 2, 1);
  expect(areas[1]).toBeCloseTo(Math.PI * 0.8 ** 2, 1);
  expect(cut(tube, 0.6)).toEqual([]);
});
