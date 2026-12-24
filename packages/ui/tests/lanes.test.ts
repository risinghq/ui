import { expect, test } from "vitest";

import { clockTime, freeGaps, laneTicks } from "../src/lanes.ts";

test("minutes after midnight print as a clock", () => {
  expect(clockTime(545)).toBe("9:05");
  expect(clockTime(1440)).toBe("0:00");
});

test("ticks land on round moments inside the span", () => {
  expect(laneTicks(510, 720, 60)).toEqual([540, 600, 660]);
});

test("free gaps skip what is busy, too short or past the end", () => {
  const items = [
    { start: 600, end: 660 },
    { start: 540, end: 620 },
    { start: 670, end: 700 },
    { start: 780, end: 900 },
  ];
  expect(freeGaps(items, { start: 480, end: 840 }, 20)).toEqual([
    { start: 480, end: 540 },
    { start: 700, end: 780 },
  ]);
});
