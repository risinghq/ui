import { expect, it } from "vitest";

import { joinedPills, neckReach, type Pill } from "../src/joined-pills.ts";

const main: Pill = { left: 0, width: 100, height: 40 };
const twin = (left: number): Pill => ({ left, width: 100, height: 40 });
const outline = (second: Pill, mirror?: number) =>
  joinedPills(main, second, neckReach(main, second, 16, 8), mirror);

/** How many closed shapes the outline has. */
const shapes = (path: string) => path.match(/M/g)!.length;

it("is one shape while the pills touch and two once they are apart", () => {
  expect(shapes(outline(twin(90)))).toBe(1);
  expect(shapes(outline(twin(101)))).toBe(1);
  expect(shapes(outline(twin(108)))).toBe(2);
});

it("is the first pill alone while the second is inside it", () => {
  const inside = { left: 40, width: 20, height: 10 };
  const alone = { left: 50, width: 0, height: 0 };
  expect(outline(inside)).toBe(outline(alone));
});

it("draws only the tip of a round twin that barely shows", () => {
  const round = { left: 62, width: 39, height: 39 };
  const itsTop = "81.5 -19.5";
  expect(joinedPills(main, round, 2)).not.toContain(itsTop);
});

it("holds only finite numbers, whichever way it is drawn", () => {
  for (let left = -20; left < 130; left += 0.5) {
    expect(outline(twin(left))).not.toMatch(/NaN|Infinity/);
    expect(outline(twin(left), 208)).not.toMatch(/NaN|Infinity/);
  }
});
