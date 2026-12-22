import { expect, test } from "vitest";

import { FIELD_NAMES, FIELDS } from "../src/glyphs/fields.ts";

const ASPECT = 3;

const sample = (
  name: (typeof FIELD_NAMES)[number],
  seed: number,
  t: number,
) => {
  const field = FIELDS[name](seed);
  const values: number[] = [];
  for (let y = 0; y <= 1; y += 0.05)
    for (let x = 0; x <= ASPECT; x += 0.05) values.push(field(x, y, t, ASPECT));
  return values;
};

test.each(FIELD_NAMES)(
  "%s stays between 0 and 1 and draws something",
  (name) => {
    for (const t of [0, 1.5, 7.3, 120]) {
      const values = sample(name, 4, t);
      for (const v of values) expect(v >= 0 && v <= 1).toBe(true);
    }
    expect(Math.max(...sample(name, 4, 1.5))).toBeGreaterThan(0.3);
  },
);

test.each(FIELD_NAMES)("%s draws the same field for the same seed", (name) => {
  expect(sample(name, 7, 2.2)).toEqual(sample(name, 7, 2.2));
  expect(sample(name, 7, 2.2)).not.toEqual(sample(name, 8, 2.2));
});

test("the flame burns at the bottom centre and leaves the top corners empty", () => {
  const flame = FIELDS.flame(2);
  for (const t of [0, 3, 9]) {
    expect(flame(ASPECT / 2, 0.97, t, ASPECT)).toBeGreaterThan(0.15);
    expect(flame(0.05, 0.05, t, ASPECT)).toBe(0);
    expect(flame(ASPECT - 0.05, 0.05, t, ASPECT)).toBe(0);
  }
});

test("the burst rests between blasts", () => {
  const values = sample("burst", 1, 4.2 * (1.2 / 1.5));
  expect(Math.max(...values)).toBe(0);
});
