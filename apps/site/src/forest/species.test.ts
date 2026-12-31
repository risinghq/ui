import { expect, test } from "vitest";

import type { TreeRecord } from "./atlas.ts";
import { growth } from "./growth.ts";
import { species } from "./species.ts";

test.each([
  ["chanticleer pear", "pear", "oval", "oval"],
  ["norway columnar maple", "maple", "palmate", "column"],
  ["ginkgo", "ginkgo", "fan", "round"],
  ["european mountain ash", "mountain ash", "ash", "round"],
  ["horse chestnut", "horse chestnut", "palmate", "round"],
  ["dawn redwood", "dawn redwood", "pine", "cone"],
  ["red oak", "oak", "oak", "round"],
])("a %s has its own leaf and crown", (name, family, leaf, habit) => {
  expect(species(name, family)).toMatchObject({ leaf, habit });
});

test("a trunk keeps its measured width against the tree's height", () => {
  const heights = [8, 90].map((diameter) => {
    const record: TreeRecord = [0, 0, 0, diameter, "", "", 7];
    const { main, metres } = growth(record, species("sugar maple", "maple"));
    const metresPerUnit = metres / main.at(-1)!.center.y;
    expect(main[1]!.radius * 200 * metresPerUnit).toBeCloseTo(diameter);
    return metres;
  });

  expect(heights[0]!).toBeLessThan(heights[1]! / 2);
});
