import { expect, test } from "vitest";

import { keyframes, type Interpolation, type Key } from "../src/keyframes.ts";

const easings = (keys: Key[]) =>
  keyframes({ property: "opacity", keys }).map((frame) => frame.easing);

/** The bezier points of the curve that leaves keyframe `i`. */
const points = (keys: Key[], i: number) => {
  const curve = String(easings(keys)[i]);
  const numbers = curve.match(/-?[\d.]+/g) ?? [];
  return numbers.map(Number) as [number, number, number, number];
};

test.each<[Interpolation, Interpolation, string]>([
  ["linear", "linear", "linear"],
  ["easy-ease", "easy-ease", "cubic-bezier(0.333, 0, 0.667, 1)"],
  ["linear", "easy-ease-in", "cubic-bezier(0.167, 0.167, 0.667, 1)"],
  ["easy-ease-out", "linear", "cubic-bezier(0.333, 0, 0.833, 0.833)"],
  ["easy-ease-in", "easy-ease-out", "linear"],
  ["hold", "easy-ease", "steps(1, end)"],
  ["linear", "overshoot", "cubic-bezier(0.167, 0.167, 0.667, 1.5)"],
  ["overshoot", "easy-ease", "cubic-bezier(0.333, 0, 0.667, 1)"],
  ["anticipate", "easy-ease", "cubic-bezier(0.333, -0.5, 0.667, 1)"],
  ["linear", "anticipate", "cubic-bezier(0.167, 0.167, 0.667, 1)"],
])("%s to %s is %s", (from, to, easing) => {
  const keys = [
    { at: 0, value: 0, ease: from },
    { at: 1, value: 10, ease: to },
  ];
  expect(easings(keys)[0]).toBe(easing);
});

test("influence sets how long an ease lasts", () => {
  const keys: Key[] = [
    { at: 0, value: 0, ease: "easy-ease", influence: 0.8 },
    { at: 1, value: 10, ease: "easy-ease" },
  ];
  expect(easings(keys)[0]).toBe("cubic-bezier(0.8, 0, 0.667, 1)");
});

test("auto bezier keeps its speed through a keyframe", () => {
  const keys: Key[] = [
    { at: 0, value: 0 },
    { at: 0.25, value: 20, ease: "auto-bezier" },
    { at: 1, value: 100 },
  ];
  const [, , x2, y2] = points(keys, 0);
  const [x1, y1] = points(keys, 1);

  const arriving = ((1 - y2) * 20) / ((1 - x2) * 0.25);
  const leaving = (y1 * 80) / (x1 * 0.75);

  expect(arriving).toBeCloseTo(100, 0);
  expect(leaving).toBeCloseTo(100, 0);
});

test("auto bezier stops where the value turns around", () => {
  const keys: Key[] = [
    { at: 0, value: 0 },
    { at: 0.5, value: 40, ease: "auto-bezier" },
    { at: 1, value: 0 },
  ];
  expect(points(keys, 0).slice(2)).toEqual([0.667, 1]);
  expect(points(keys, 1).slice(0, 2)).toEqual([0.333, 0]);
});

test("tracks share one timeline, and each holds its ends", () => {
  const frames = keyframes(
    {
      property: "translate",
      keys: [
        { at: 0, value: 0 },
        { at: 1, value: 40 },
      ],
      format: (y) => `0 ${y}px`,
    },
    {
      property: "opacity",
      keys: [
        { at: 0.2, value: 0, ease: "easy-ease" },
        { at: 0.6, value: 1, ease: "easy-ease" },
      ],
    },
  );
  expect(frames).toEqual([
    { offset: 0, translate: "0 0px", easing: "linear" },
    { offset: 0, opacity: "0", easing: "linear" },
    {
      offset: 0.2,
      opacity: "0",
      easing: "cubic-bezier(0.333, 0, 0.667, 1)",
    },
    { offset: 0.6, opacity: "1", easing: "linear" },
    { offset: 1, translate: "0 40px", easing: "linear" },
    { offset: 1, opacity: "1", easing: "linear" },
  ]);
});
