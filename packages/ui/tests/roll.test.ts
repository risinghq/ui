import { expect, test } from "vitest";

import { rollCells } from "../src/roll.ts";

const keys = (text: string) => rollCells(text).map((cell) => cell.key);

test("a column keeps its key when the value gains a digit on the left", () => {
  const before = rollCells("$96");
  const after = rollCells("$104");
  const ones = (cells: typeof before) => cells.find((c) => c.key === "d0");
  expect(ones(before)?.digit).toBe(6);
  expect(ones(after)?.digit).toBe(4);
  expect(keys("$104")).toEqual(["c3$", "d2", "d1", "d0"]);
});

test("signs and separators are cells with no digit", () => {
  const cells = rollCells("-1,250.5");
  expect(cells.map((cell) => cell.char).join("")).toBe("-1,250.5");
  expect(cells.filter((cell) => cell.digit === undefined)).toEqual([
    { key: "c5-", char: "-" },
    { key: "c4,", char: "," },
    { key: "c1.", char: "." },
  ]);
});
