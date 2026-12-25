import { fileURLToPath } from "node:url";

import { chromium, type Page } from "playwright";
import { build } from "vite";
import { afterAll, beforeAll, beforeEach, expect, it } from "vitest";

// The layout moves the dot 100 px right and 60 px down, and grows the box.
const PAGE = `
  <style>
    #box { position: relative; height: 40px; --layout-duration: 400ms; --ease-out: linear }
    #box[data-open] { height: 100px }
    #dot { position: absolute; left: 0; top: 0; width: 10px; height: 10px }
    [data-open] > #dot { left: 100px; top: 60px }
  </style>
  <div id="box"><i id="dot" data-moves></i></div>`;

let script: string;
let browser: Awaited<ReturnType<typeof chromium.launch>>;
let page: Page;

beforeAll(async () => {
  const entry = new URL("../src/layout-motion.ts", import.meta.url);
  const out = await build({
    configFile: false,
    logLevel: "silent",
    build: {
      write: false,
      minify: false,
      lib: {
        entry: fileURLToPath(entry),
        formats: ["iife"],
        name: "layout",
      },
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
  await page.addScriptTag({ content: script });
});

function start(motion: "on" | "off") {
  return page.evaluate((mode) => {
    document.documentElement.dataset.motion = mode;
    (window as any).layout.layoutMotion(document.getElementById("box"), {
      attribute: "data-open",
      moving: "[data-moves]",
    });
  }, motion);
}

/**
 * Flips the box and holds its move `time` ms in. Reports the dot's x and y and
 * the box's height, right after the flip and at that time.
 */
function flip(time: number) {
  return page.evaluate(async (at) => {
    const box = document.getElementById("box")!;
    const dot = document.getElementById("dot")!;

    const shown = () => {
      const { left, top } = dot.getBoundingClientRect();
      const frame = box.getBoundingClientRect();
      return [left - frame.left, top - frame.top, frame.height].map(Math.round);
    };

    box.toggleAttribute("data-open");
    await Promise.resolve();
    const animations = document.getAnimations();
    for (const animation of animations) animation.pause();
    const flipped = shown();

    for (const animation of animations) animation.currentTime = at;
    return { flipped, held: shown() };
  }, time);
}

it("slides from the old place while the root grows", async () => {
  await start("on");
  expect(await flip(200)).toEqual({
    flipped: [0, 0, 40],
    held: [50, 30, 70],
  });
});

it("continues from the frame on screen when reversed half-way", async () => {
  await start("on");
  await flip(200);
  expect(await flip(200)).toEqual({
    flipped: [50, 30, 70],
    held: [25, 15, 55],
  });
});

it("changes the layout at once with motion off", async () => {
  await start("off");
  expect((await flip(0)).flipped).toEqual([100, 60, 100]);
});
