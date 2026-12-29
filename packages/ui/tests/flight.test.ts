import { expect, it } from "vitest";

import { partPages } from "./part-page.ts";

const open = partPages(
  "flight",
  `<style>
    body { margin: 0 }
    div { position: absolute; width: 20px; height: 20px }
    #to { left: 200px; top: 100px; width: 40px; height: 40px }
  </style>
  <div id="from">x</div><div id="to">y</div>`,
);

it("carries a copy to the target at its size, then leaves nothing behind", async () => {
  const page = await open();
  const flown = await page.evaluate(async () => {
    /** The middle of `el` and its width. */
    const measure = (el: Element) => {
      const { x, y, width, height } = el.getBoundingClientRect();
      return [x + width / 2, y + height / 2, width].map(Math.round);
    };
    const from = document.getElementById("from")!;
    const to = document.getElementById("to")!;
    const landed = (window as any).kit.flight(from, () => to);
    // The change that asked for the flight takes the source away.
    from.remove();
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);

    const copy = document.querySelector("[data-slot=flight]")!;
    const [trip] = copy.getAnimations();
    trip!.pause();
    trip!.currentTime = 0;
    const start = measure(copy);
    trip!.currentTime = 519.99;
    const end = measure(copy);
    const covered = getComputedStyle(to).opacity;
    trip!.finish();
    await landed;
    return {
      start,
      end,
      covered,
      left: document.querySelectorAll("[data-slot=flight]").length,
      shown: getComputedStyle(to).opacity,
    };
  });
  expect(flown).toEqual({
    start: [10, 10, 20],
    end: [220, 120, 40],
    covered: "0",
    left: 0,
    shown: "1",
  });
  await page.close();
});

it("does nothing with motion off", async () => {
  const page = await open();
  const copies = await page.evaluate(async () => {
    document.documentElement.dataset.motion = "off";
    const [from, to] = document.querySelectorAll("div");
    await (window as any).kit.flight(from, to);
    return document.querySelectorAll("[data-slot=flight]").length;
  });
  expect(copies).toBe(0);
  await page.close();
});
