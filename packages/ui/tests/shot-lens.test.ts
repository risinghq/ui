import { describe, expect, test } from "vitest";

import { masks, slope } from "../src/shot/lens.ts";

/** Opacity of a mask's gradient at `at` (0..1 along its line). */
function opacityAt(mask: string, at: number): number {
  const stops = [...mask.matchAll(/(#000|#0000) (-?[\d.]+)%/g)].map(
    ([, color, pos]) => ({
      on: color === "#000" ? 1 : 0,
      at: Number(pos) / 100,
    }),
  );
  const first = stops[0]!;
  if (at <= first.at) return first.on;
  for (let i = 1; i < stops.length; i++) {
    const a = stops[i - 1]!;
    const b = stops[i]!;
    if (at <= b.at) return a.on + ((b.on - a.on) * (at - a.at)) / (b.at - a.at);
  }
  return stops.at(-1)!.on;
}

describe("shot lens", () => {
  test("tipping the top away makes depth grow up the screen", () => {
    const { angle, rate } = slope([30, 0, 0]);
    expect(angle).toBeCloseTo(0);
    expect(rate).toBeCloseTo(Math.tan(Math.PI / 6));
  });

  test("turning the right side away makes depth grow to the right", () => {
    expect(slope([0, 30, 0]).angle).toBeCloseTo(90);
  });

  test("a flat set is sharp everywhere", () => {
    expect(masks(slope([0, 0, 0]), 0.5, 28, 800, 500, 5)).toEqual(
      Array(5).fill(null),
    );
  });

  test("the focus is sharp and the far edge carries the widest blur", () => {
    const list = masks(slope([40, 0, 0]), 0.4, 28, 800, 500, 5);
    const drawn = list.filter((m): m is string => m !== null);
    expect(drawn).toHaveLength(4);
    for (const mask of drawn) expect(opacityAt(mask, 0.4)).toBe(0);
    // The far edge sits 0.6 of the line from focus: 14px of blur, where layer
    // 3 (14px) takes over from layer 2 (7px), so layer 2 is still fading out.
    expect(list[4]).toBeNull();
    expect(opacityAt(list[3]!, 1)).toBe(1);
    expect(opacityAt(list[0]!, 1)).toBe(0);
    expect(opacityAt(list[1]!, 1)).toBe(0);
  });
});
