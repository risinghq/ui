import { expect, test } from "vitest";

import { spring } from "../src/spring.ts";

const pointsOf = (easing: string) => easing.match(/-?[\d.]+/g)!.map(Number);

/** The spring's place at `ms`, between the points as the browser reads them. */
function placeAt(ms: number, { duration, easing }: ReturnType<typeof spring>) {
  const points = pointsOf(easing);
  const at = (ms / duration) * (points.length - 1);
  const before = Math.floor(at);
  const from = points[before]!;
  return from + (points[before + 1]! - from) * (at - before);
}

test.each([0, 0.2, 0.4, 0.8])(
  "bounce %d starts at 0 and ends at 1",
  (bounce) => {
    const points = pointsOf(spring({ bounce }).easing);
    expect(points[0]).toBe(0);
    expect(points.at(-1)).toBe(1);
    expect(points.at(-2)).toBeCloseTo(1, 1);
  },
);

test("no bounce never passes the end", () => {
  const points = pointsOf(spring({ bounce: 0 }).easing);
  expect(Math.max(...points)).toBe(1);
  expect(points).toEqual(points.toSorted((a, b) => a - b));
});

// A damping of 1 - bounce peaks at 1 + e^(-pi * d / sqrt(1 - d^2)).
test.each([
  [0.2, 1.015],
  [0.4, 1.095],
])("bounce %d peaks at %d", (bounce, peak) => {
  const points = pointsOf(spring({ bounce }).easing);
  expect(Math.max(...points)).toBeCloseTo(peak, 2);
});

test.each([0, 0.2, 0.4])(
  "bounce %d is nearly there at its duration",
  (bounce) => {
    const timing = spring({ duration: 500, bounce });
    expect(Math.abs(1 - placeAt(500, timing))).toBeLessThan(0.05);
  },
);

test("a longer duration keeps the shape", () => {
  const short = spring({ duration: 200, bounce: 0.3 });
  const long = spring({ duration: 600, bounce: 0.3 });
  expect(long.easing).toBe(short.easing);
  expect(long.duration / short.duration).toBeCloseTo(3, 1);
});

test("a bounce past the limit still settles", () => {
  expect(spring({ bounce: 2 })).toEqual(spring({ bounce: 0.8 }));
  expect(spring({ bounce: -1 })).toEqual(spring({ bounce: 0 }));
});
