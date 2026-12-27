import { fileURLToPath } from "node:url";

import { chromium, type Browser, type Page } from "playwright";
import { build } from "vite";
import { afterAll, beforeAll, expect, it } from "vitest";

import { nearestStep } from "../src/pill-slider.ts";

// The thumb is 80 px of a 380 px track, so each of the 5 steps is 60 px.
const PAGE = `
  <style>
    body { margin: 0 }
    input {
      appearance: none; display: block; width: 380px; height: 40px; margin: 0;
    }
    input::-webkit-slider-thumb { appearance: none; width: 80px; height: 40px }
  </style>
  <form>
    <span id="root">
      <span data-slot="letters"></span>
      <span data-slot="pill-slider-size">7 days</span>
      <input type="range" min="2" max="7" step="1" value="2" name="days">
    </span>
  </form>`;

let script: string;
let browser: Browser;

beforeAll(async () => {
  const out = await build({
    configFile: false,
    logLevel: "silent",
    build: {
      write: false,
      lib: {
        entry: fileURLToPath(new URL("../src/pill-slider.ts", import.meta.url)),
        formats: ["iife"],
        name: "kit",
      },
    },
  });
  const [result] = Array.isArray(out) ? out : [out];
  if (!("output" in result)) throw new Error("no output");
  script = result.output[0].code;
  browser = await chromium.launch();
});

afterAll(() => browser?.close());

async function start(): Promise<Page> {
  const page = await browser.newPage();
  await page.setContent(PAGE);
  await page.addScriptTag({ content: script });
  await page.evaluate(() => {
    const kit = (window as any).kit;
    const heard = { changed: [] as number[], committed: [] as number[] };
    const slider = kit.pillSlider(document.getElementById("root"), () => ({
      step: 1,
      format: (value: number) => `${value} days`,
      onValueChange: (value: number) => heard.changed.push(value),
      onValueCommit: (value: number) => heard.committed.push(value),
    }));
    Object.assign(window, { heard, slider });
  });
  return page;
}

const state = (page: Page) =>
  page.evaluate(() => {
    const root = document.getElementById("root")!;
    const input = root.querySelector("input")!;
    return {
      ...(window as any).heard,
      at: Number(root.style.getPropertyValue("--at")),
      says: input.getAttribute("aria-valuetext"),
      sends: new FormData(document.querySelector("form")!).get("days"),
      isDragging: root.hasAttribute("data-dragging"),
    };
  });

it("finds the nearest value on the scale", () => {
  const thirds = { min: 0, max: 10, step: 3 };
  expect(nearestStep(4.4, thirds)).toBe(3);
  expect(nearestStep(10, thirds)).toBe(9);
  expect(nearestStep(0.31, { min: 0, max: 1, step: 0.1 })).toBe(0.3);
  expect(nearestStep(1, { min: 0, max: 1, step: 0.1 })).toBe(1);
  expect(nearestStep(-5, { min: 2, max: 7, step: 1 })).toBe(2);
});

it("follows a drag between values, then settles and commits once", async () => {
  const page = await start();
  await page.mouse.move(40, 20);
  await page.mouse.down();
  await page.mouse.move(100, 20);
  await page.mouse.move(180, 20);
  const during = await state(page);
  expect(during.at).toBeCloseTo(140 / 300, 1);
  expect(during).toMatchObject({
    changed: [3, 4],
    committed: [],
    says: "4 days",
    isDragging: true,
  });

  await page.mouse.up();
  expect(await state(page)).toEqual({
    changed: [3, 4],
    committed: [4],
    at: 0.4,
    says: "4 days",
    sends: "4",
    isDragging: false,
  });
});

it("moves by the step with keys, and commits each", async () => {
  const page = await start();
  await page.locator("input").focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("End");
  expect(await state(page)).toMatchObject({
    changed: [3, 7],
    committed: [3, 7],
    at: 1,
  });
});

it("takes a value from outside, but not while it is held", async () => {
  const page = await start();
  const set = (value: number) =>
    page.evaluate((to) => (window as any).slider.set(to), value);
  await set(5);
  expect(await state(page)).toMatchObject({
    changed: [],
    committed: [],
    says: "5 days",
    sends: "5",
  });

  await page.mouse.move(220, 20);
  await page.mouse.down();
  await set(2);
  expect(await state(page)).toMatchObject({ says: "5 days" });
  await page.mouse.up();
});

it("goes back to its first value when its form is reset", async () => {
  const page = await start();
  await page.locator("input").focus();
  await page.keyboard.press("End");
  await page.evaluate(() => document.querySelector("form")!.reset());
  expect(await state(page)).toMatchObject({ at: 0, says: "2 days" });
});
