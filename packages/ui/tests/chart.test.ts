import { expect, test } from "vitest";

import {
  barChart,
  formatNumber,
  indexAt,
  lineChart,
  reading,
  sparkline,
  ticks,
} from "../src/chart.ts";

test("ticks are round values that cover the data", () => {
  expect(ticks(3, 97)).toEqual([0, 25, 50, 75, 100]);
  expect(ticks(-12, 38)).toEqual([-20, 0, 20, 40]);
  expect(ticks(0.12, 0.31)).toEqual([0.1, 0.15, 0.2, 0.25, 0.3, 0.35]);
  expect(ticks(5, 5)).toEqual([5, 10]);
});

test("numbers carry a true minus, their unit, and a sign when asked", () => {
  expect(formatNumber(-1234.5, { decimals: 1 })).toBe("−1,234.5");
  expect(formatNumber(12, { unit: "%" }, true)).toBe("+12%");
  expect(formatNumber(-0.001, { unit: "$", decimals: 2 })).toBe("$0.00");
  expect(formatNumber(-1234.5, { unit: "S/", decimals: 2 })).toBe(
    "−S/ 1,234.50",
  );
  expect(formatNumber(340, { unit: "ms" })).toBe("340 ms");
});

test("the ticks of a narrow range all print differently", () => {
  const printed = (values: number[], unit?: string) =>
    lineChart({
      labels: ["a", "b"],
      series: [{ name: "s", values }],
      unit,
    }).yTicks.map((tick) => tick.text);
  expect(printed([0.01, 0.07], "$")).toEqual([
    "$0",
    "$0.02",
    "$0.04",
    "$0.06",
    "$0.08",
  ]);
  expect(printed([1010, 1900])).toEqual(["1K", "1.25K", "1.5K", "1.75K", "2K"]);
});

test("the last x label replaces a tick that would crowd it", () => {
  const labels = "abcdefghij".split("");
  const chart = lineChart({
    labels,
    series: [{ name: "s", values: labels.map((_, i) => i) }],
  });
  expect(chart.xTicks.map((tick) => tick.text)).toEqual([
    "a",
    "c",
    "e",
    "g",
    "j",
  ]);
});

test("a missing value breaks the line and the area into runs", () => {
  const chart = lineChart({
    labels: ["a", "b", "c", "d", "e"],
    series: [{ name: "s", values: [1, 2, null, 4, 5] }],
    zero: true,
  });
  const line = chart.lines[0]!;
  expect(line.d.match(/M/g)).toHaveLength(2);
  expect(line.area.match(/Z/g)).toHaveLength(2);
  expect(line.end).toMatchObject({ x: 1, text: "s" });
});

test("a highlight greys every other series", () => {
  const chart = lineChart({
    labels: ["a", "b"],
    series: [
      { name: "us", values: [1, 2] },
      { name: "them", values: [2, 1] },
    ],
    highlight: "us",
  });
  expect(chart.lines.map((l) => [l.color, l.context])).toEqual([
    ["var(--chart-1)", false],
    ["var(--chart-context)", true],
  ]);
});

test("end labels of lines that finish together are pushed apart", () => {
  const chart = lineChart({
    labels: ["a", "b"],
    series: [
      { name: "one", values: [0, 50] },
      { name: "two", values: [0, 51] },
      { name: "three", values: [0, 100] },
    ],
  });
  const ys = chart.lines.map((l) => l.end!.y);
  expect(ys[1]! - ys[0]!).toBeGreaterThanOrEqual(0.09 - 1e-9);
  expect(Math.max(...ys)).toBeLessThanOrEqual(1);
});

test("bars stand on zero, and a negative bar hangs below it", () => {
  const chart = barChart({
    labels: ["up", "down"],
    series: [{ name: "change", values: [30, -10] }],
  });
  const up = chart.bars[0]!;
  const down = chart.bars[1]!;
  expect(chart.yTicks.map((t) => t.value)).toContain(0);
  expect(up.y0).toBeCloseTo(chart.baseline);
  expect(down.y1).toBeCloseTo(chart.baseline);
  expect(down.y0).toBeLessThan(chart.baseline);
});

test("the readout shows every series at the label under the pointer", () => {
  const input = {
    labels: ["Jan", "Feb", "Mar"],
    series: [
      { name: "a", values: [1, 2, 3] },
      { name: "b", values: [3, null, 1] },
    ],
  };
  const chart = lineChart(input);
  const index = indexAt(chart.xs, 0.45);
  const read = reading(input, chart, index);
  expect(read.label).toBe("Feb");
  expect(read.values.map((v) => v.text)).toEqual(["2", "No data"]);
});

test("a bar sparkline places its reference on the scale that holds zero", () => {
  const values = [10, 20];
  expect(sparkline(values, 15).reference).toBeCloseTo(0.5);
  expect(sparkline(values, 15, "bar").reference).toBeCloseTo(0.75);
  expect(sparkline([1, 4, null]).end).toEqual({ x: 0.5, y: 1 });
});
