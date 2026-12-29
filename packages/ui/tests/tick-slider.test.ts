import type { Page } from "playwright";
import { expect, it } from "vitest";

import { closer } from "../src/tick-slider.ts";
import { partPages } from "./part-page.ts";

const start = partPages(
  "tick-slider",
  `<style>
    #root { display: block; width: 400px; height: 100px;
      --_tall: 3; --_fall: 0.2; --_low: 1;
      --_follow: 45ms; --_coast: 105ms; --_trail: 50ms }
    svg { width: 20px; height: 20px }
  </style>
  <span id="root">
    <svg data-slot="tick-slider-ruler" viewBox="0 0 1 1">
      <path data-slot="tick-slider-ticks" />
    </svg>
    <span data-slot="letters"></span>
    <input type="range" min="1" max="60" value="10" />
  </span>`,
);

async function open(): Promise<Page> {
  const page = await start();
  await page.evaluate(() => {
    const committed: number[] = [];
    (window as any).kit.tickSlider(document.getElementById("root"), () => ({
      format: String,
      onValueCommit: (value: number) => committed.push(value),
    }));
    Object.assign(window, { committed });
  });
  return page;
}

/** Drags from the middle by `moves`, one each `gap` ms, and lets go. */
const drag = (page: Page, moves: number[], gap: number) =>
  page.evaluate(
    ([offsets, every]) => {
      const root = document.getElementById("root")!;
      root.setPointerCapture = () => {};
      const middle = root.getBoundingClientRect().left + 200;
      const send = (type: string, x: number, time: number) => {
        const event = new PointerEvent(type, {
          pointerId: 1,
          isPrimary: true,
          clientX: middle + x,
          bubbles: true,
          cancelable: true,
        });
        Object.defineProperty(event, "timeStamp", { value: time });
        root.dispatchEvent(event);
      };
      send("pointerdown", 0, 0);
      offsets.forEach((x, i) => send("pointermove", x, (i + 1) * every));
      send("pointerup", offsets.at(-1) ?? 0, (offsets.length + 1) * every);
      return (window as any).committed as number[];
    },
    [moves, gap] as const,
  );

it("follows a slow drag, runs on when thrown, and stops at the ends", async () => {
  const page = await open();
  // Three ticks to the left bring a higher number to the needle.
  expect(await drag(page, [-30, -60], 200)).toEqual([13]);
  await page.close();

  const thrown = await open();
  const [far] = await drag(thrown, [-20, -40, -60], 16);
  expect(far).toBeGreaterThan(15);
  await thrown.close();

  const pulled = await open();
  expect(await drag(pulled, [200, 400], 200)).toEqual([1]);
  await pulled.close();
});

it("closes the same part of the way whatever the frame rate", () => {
  const once = closer(0, 10, 32, 105);
  const twice = closer(closer(0, 10, 16, 105), 10, 16, 105);
  expect(twice).toBeCloseTo(once);
});
