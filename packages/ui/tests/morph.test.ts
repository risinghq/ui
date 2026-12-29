import { fileURLToPath } from "node:url";

import { chromium, type Page } from "playwright";
import { build } from "vite";
import { afterAll, beforeAll, beforeEach, expect, it } from "vitest";

// The box grows from 40 by 20 to 140 by 120, and the shared square moves from
// its left top corner to 100 px right and 100 px down.
const PAGE = `
  <style>
    body { margin: 0 }
    #box { --morph-duration: 400ms; --morph-ease: linear; --morph-x: 0; --morph-y: 0 }
    [data-name="small"] { width: 40px; height: 20px }
    [data-name="large"] { width: 140px; height: 120px }
    [data-share] { display: block; width: 20px; height: 20px }
    [data-name="large"] [data-share] { margin: 100px 0 0 100px }
  </style>
  <div id="box" data-slot="morph" data-view="small">
    <div data-slot="morph-view" data-name="small" data-active><button data-share="a"></button></div>
    <div data-slot="morph-view" data-name="large" inert><button data-share="a"></button></div>
  </div>`;

let script: string;
let browser: Awaited<ReturnType<typeof chromium.launch>>;
let page: Page;

beforeAll(async () => {
  const entry = new URL("../src/morph.ts", import.meta.url);
  const out = await build({
    configFile: false,
    logLevel: "silent",
    build: {
      write: false,
      minify: false,
      lib: { entry: fileURLToPath(entry), formats: ["iife"], name: "kit" },
    },
  });
  const [result] = Array.isArray(out) ? out : [out];
  if (!("output" in result)) throw new Error("no output");
  script = result.output[0].code;
  browser = await chromium.launch();
});

afterAll(() => browser?.close());

beforeEach(async () => {
  page = await browser.newPage();
  await page.setContent(PAGE);
  await page.addStyleTag({
    path: fileURLToPath(new URL("../../theme/src/morph.css", import.meta.url)),
  });
  await page.addScriptTag({ content: script });
});

function start(motion: "on" | "off") {
  return page.evaluate((mode) => {
    document.documentElement.dataset.motion = mode;
    (window as any).kit.morph(document.getElementById("box"));
  }, motion);
}

/**
 * Shows a view and holds the move `time` ms in. Reports the box's width and
 * height and the shared square's x and y, at the change and at that time.
 */
function show(name: string, time: number) {
  return page.evaluate(
    async ([view, at]) => {
      const box = document.getElementById("box")!;

      const shown = () => {
        const frame = box.getBoundingClientRect();
        const square = box
          .querySelector("[data-active] [data-share]")!
          .getBoundingClientRect();
        return [frame.width, frame.height, square.x, square.y].map(Math.round);
      };

      for (const el of box.children) {
        const isShown = (el as HTMLElement).dataset.name === view;
        el.toggleAttribute("data-active", isShown);
        el.toggleAttribute("inert", !isShown);
      }
      box.dataset.view = view;
      await Promise.resolve();

      const moves = document.getAnimations();
      for (const move of moves) move.pause();
      const changed = shown();
      for (const move of moves) move.currentTime = at;
      return { changed, held: shown() };
    },
    [name, time] as const,
  );
}

it("moves the box and the shared element from the old view to the new", async () => {
  await start("on");
  expect(await show("large", 200)).toEqual({
    changed: [40, 20, 0, 0],
    held: [90, 70, 50, 50],
  });
});

it("goes on from the frame on screen when changed back half-way", async () => {
  await start("on");
  await show("large", 200);
  expect(await show("small", 200)).toEqual({
    changed: [90, 70, 50, 50],
    held: [65, 45, 25, 25],
  });
});

it("carries both views along with the shared element", async () => {
  await start("on");
  await page.evaluate(() => {
    const box = document.getElementById("box")!;
    box.dataset.carry = "";
    for (const view of box.children)
      view.insertAdjacentHTML("beforeend", "<i style='display:block'>x</i>");
  });
  await show("large", 200);

  // The square itself is still in its view, and the old view goes with it.
  const [square, large, small] = await page.evaluate(() =>
    [
      "[data-active] [data-share]",
      "[data-name=large]",
      "[data-name=small]",
    ].map((part) => {
      const { x, y } = document.querySelector(part)!.getBoundingClientRect();
      return [Math.round(x), Math.round(y)];
    }),
  );
  expect({ square, large, small }).toEqual({
    square: [50, 50],
    large: [-50, -50],
    small: [50, 50],
  });
});

it("flies what else is shared to its own place while the views are carried", async () => {
  await start("on");
  await page.evaluate(() => {
    const box = document.getElementById("box")!;
    box.dataset.carry = "";
    const [small, large] = box.children;
    const other = (left: number) =>
      `<b data-share="b" style="position: absolute; margin: 0; top: 0; left: ${left}px"></b>`;
    small!.insertAdjacentHTML("afterbegin", other(0));
    large!.insertAdjacentHTML("afterbegin", other(40));
  });

  // The views follow the square, the last one they share, down to 50 by 50.
  expect((await show("large", 200)).held.slice(2)).toEqual([20, 0]);
  const square = await page.evaluate(() => {
    const el = document.querySelector("[data-active] [data-share=a]")!;
    const { x, y } = el.getBoundingClientRect();
    return [x, y].map(Math.round);
  });
  expect(square).toEqual([50, 50]);
});

it("leaves the box no size of its own once it is still", async () => {
  await start("on");
  await show("large", 0);
  const inline = await page.evaluate(async () => {
    for (const move of document.getAnimations()) move.finish();
    await new Promise(requestAnimationFrame);
    const box = document.getElementById("box")!;
    return [box.dataset.morphing, box.querySelector("[style*=width]")];
  });
  expect(inline).toEqual([undefined, null]);
});

it("changes at once with motion off, and keeps the focus in the box", async () => {
  await start("off");
  await page.focus("[data-active] button");
  expect((await show("large", 0)).changed).toEqual([140, 120, 100, 100]);
  expect(
    await page.evaluate(
      () => document.activeElement?.parentElement?.dataset.name,
    ),
  ).toBe("large");
});
