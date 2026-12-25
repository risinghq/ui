import { expect, test } from "vitest";

import { curlPoint } from "../src/page-turn.ts";
import {
  dayLabel,
  headingParts,
  marksByDate,
  turnDirection,
} from "../src/wall-calendar.ts";

test("the marks of a day keep the order they were given in", () => {
  const marks = [
    { date: "2026-12-18", label: "Music" },
    { date: "2026-12-02", label: "Notes" },
    { date: "2026-12-18", label: "Film" },
  ];
  const days = marksByDate(marks);
  expect(days.get("2026-12-18")).toEqual([marks[0], marks[2]]);
  expect(days.get("2026-12-03")).toBeUndefined();
  expect(dayLabel("2026-12-18", days.get("2026-12-18")!, "en-US")).toBe(
    "Friday, December 18, 2026, Music, Film",
  );
});

test("a month's name follows the locale, with its year told apart", () => {
  const year = (locale: string) =>
    headingParts("2026-12", locale).map((part) =>
      part.year ? `[${part.text}]` : part.text,
    );
  expect(year("en-US").join("")).toBe("December [2026]");
  expect(year("es-PE").join("")).toBe("diciembre de [2026]");
});

test("the page turns forward to a later month and back to an earlier one", () => {
  expect(turnDirection("2026-12", "2027-01")).toBe(1);
  expect(turnDirection("2027-01", "2026-12")).toBe(-1);
  expect(turnDirection("2026-12", "2026-12")).toBe(0);
});

test("paper is flat up to the fold, stands at the roll's edge and lies back over it", () => {
  const quarter = (Math.PI / 2) * 10;
  const at = (s: number) => {
    const { y, z } = curlPoint(s, 100, 10);
    return [y, z].map((n) => Math.round(n));
  };
  expect(at(80)).toEqual([80, 0]);
  expect(at(100 + quarter)).toEqual([110, 10]);
  expect(at(100 + 2 * quarter)).toEqual([100, 20]);
  expect(at(100 + 2 * quarter + 30)).toEqual([70, 20]);
});
