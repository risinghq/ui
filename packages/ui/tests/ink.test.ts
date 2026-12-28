import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { chromium, type Browser, type Page } from "playwright";
import { build } from "vite";
import { afterAll, beforeAll, expect, it } from "vitest";

import { centreLine } from "../src/ink-shape.ts";
import type { InkPoint, InkStroke } from "../src/ink.ts";

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));
const CSS = readFileSync(here("../../theme/src/ink.css"), "utf8");

const PAGE = `
  <style>${CSS} body { margin: 0 } #root { width: 400px; height: 300px }</style>
  <div id="root" data-slot="ink" style="--fg: rgb(0, 0, 0)">
    <div data-slot="ink-bar">
      <button data-tool="ink">Pen</button>
      <button data-tool="eraser">Eraser</button>
      <button data-tool="hand">Move</button>
      <button data-action="undo">Undo</button>
      <button data-action="redo">Redo</button>
      <button data-action="clear">Clear</button>
      <button data-action="showAll">100%</button>
    </div>
    <div data-slot="ink-view">
      <canvas data-slot="ink-canvas" tabindex="0"></canvas>
    </div>
  </div>`;

type Place = [x: number, y: number];

let script: string;
let browser: Browser;

beforeAll(async () => {
  const out = await build({
    configFile: false,
    logLevel: "silent",
    build: {
      write: false,
      lib: { entry: here("../src/ink.ts"), formats: ["iife"], name: "kit" },
    },
  });
  const [result] = Array.isArray(out) ? out : [out];
  if (!("output" in result)) throw new Error("no output");
  script = result.output[0].code;
  browser = await chromium.launch();
});

afterAll(() => browser?.close());

async function start(strokes: InkStroke[] = []): Promise<Page> {
  const page = await browser.newPage();
  await page.setContent(PAGE);
  await page.addScriptTag({ content: script });
  await page.evaluate((first) => {
    const saved = { strokes: first };
    Object.assign(window, { saved });
    (window as any).kit.ink(document.getElementById("root"), {
      strokes: first,
      onChange: (next: InkStroke[]) => (saved.strokes = next),
    });
  }, strokes);
  return page;
}

const saved = (page: Page): Promise<InkStroke[]> =>
  page.evaluate(() => (window as any).saved.strokes);

/** Whether the canvas has ink at a place, in CSS pixels from its corner. */
const isInked = (page: Page, [x, y]: Place) =>
  page.locator("canvas").evaluate(
    (el, at) => {
      const context = (el as HTMLCanvasElement).getContext("2d")!;
      const { data } = context.getImageData(at[0]! - 2, at[1]! - 2, 5, 5);
      return data.some((value) => value > 0);
    },
    [x, y],
  );

const showsInk = (page: Page, at: Place) =>
  expect
    .poll(() => isInked(page, at), { message: `ink at ${at.join(", ")}` })
    .toBe(true);

async function mouseDrag(
  page: Page,
  from: Place,
  to: Place,
  button: "left" | "middle" = "left",
) {
  const box = (await page.locator("canvas").boundingBox())!;
  await page.mouse.move(box.x + from[0], box.y + from[1]);
  await page.mouse.down({ button });
  await page.mouse.move(box.x + to[0], box.y + to[1], { steps: 8 });
  await page.mouse.up({ button });
}

type Pointer = { id: number; type: "pen" | "touch"; pressure?: number };

/** Sends one real PointerEvent; Playwright drives no pen. */
const point = (page: Page, name: string, pointer: Pointer, at: Place) =>
  page.locator("canvas").evaluate(
    (canvas, sent) => {
      const box = canvas.getBoundingClientRect();
      canvas.setPointerCapture = () => {};
      canvas.dispatchEvent(
        new PointerEvent(sent.name, {
          pointerId: sent.pointer.id,
          pointerType: sent.pointer.type,
          pressure: sent.pointer.pressure ?? 0.5,
          clientX: box.left + sent.at[0]!,
          clientY: box.top + sent.at[1]!,
          bubbles: true,
          cancelable: true,
        }),
      );
    },
    { name, pointer, at },
  );

async function drag(page: Page, pointer: Pointer, from: Place, to: Place) {
  await point(page, "pointerdown", pointer, from);
  await point(page, "pointermove", pointer, to);
  await point(page, "pointerup", pointer, to);
}

const line = (y: number, left = 100): InkStroke => ({
  color: "ink",
  points: [
    [left, y, 0.5],
    [left + 200, y, 0.5],
  ],
});

it("draws with a mouse, and undoes and redoes it", async () => {
  const page = await start();
  await mouseDrag(page, [50, 50], [150, 50]);
  await showsInk(page, [100, 50]);
  const [stroke] = await saved(page);
  expect(stroke!.points[0]!.slice(0, 2), "sheet units").toEqual([50, 50]);

  await page.keyboard.press("Control+z");
  expect(await saved(page)).toEqual([]);
  await expect.poll(() => isInked(page, [100, 50])).toBe(false);

  await page.keyboard.press("Control+Shift+z");
  expect(await saved(page)).toEqual([stroke]);
});

it("never makes anything scroll, even when written past its edges", async () => {
  const page = await start();
  await mouseDrag(page, [200, 100], [200, 600]);
  await mouseDrag(page, [200, 100], [900, 100]);

  const scrollers = await page.evaluate(() =>
    [...document.querySelectorAll("*")]
      .filter((el) => {
        const { overflowX, overflowY } = getComputedStyle(el);
        const isPage = el === document.documentElement;
        const canScroll =
          isPage || /auto|scroll/.test(`${overflowX} ${overflowY}`);
        const isOverfull =
          el.scrollHeight > el.clientHeight || el.scrollWidth > el.clientWidth;
        return canScroll && isOverfull;
      })
      .map((el) => el.tagName),
  );
  expect(await saved(page)).toHaveLength(2);
  expect(scrollers).toEqual([]);
});

it("moves the paper without marking it, and writes where it then lies", async () => {
  const page = await start([line(100)]);
  await showsInk(page, [200, 100]);

  await page.locator("canvas").hover();
  await page.mouse.wheel(0, 30);
  await showsInk(page, [200, 70]);

  await mouseDrag(page, [50, 50], [50, 70], "middle");
  await showsInk(page, [200, 90]);

  await page.keyboard.down(" ");
  await mouseDrag(page, [50, 50], [50, 80]);
  await page.keyboard.up(" ");
  await showsInk(page, [200, 120]);

  await page.click("[data-tool=hand]");
  await mouseDrag(page, [50, 50], [50, 30]);
  await showsInk(page, [200, 100]);
  expect(await saved(page)).toHaveLength(1);

  await mouseDrag(page, [50, 80], [50, 30]);
  await page.click("[data-tool=ink]");
  await mouseDrag(page, [50, 80], [150, 80]);
  const written = (await saved(page))[1]!;
  expect(written.points[0]!.slice(0, 2)).toEqual([50, 130]);
});

it("zooms with the wheel, and shows everything again", async () => {
  const page = await start([line(100), line(700)]);
  const zoom = async () =>
    parseInt((await page.textContent("[data-action=showAll]"))!, 10);
  await page.click("[data-action=showAll]");
  const whole = await zoom();
  expect(whole).toBeLessThan(50);

  await page.locator("canvas").hover();
  await page.keyboard.down("Control");
  await page.mouse.wheel(0, -100);
  await page.keyboard.up("Control");
  await expect.poll(zoom).toBeGreaterThan(whole);

  await page.click("[data-action=showAll]");
  expect(await zoom()).toBe(whole);
});

it("opens a drawing in view, wherever it was written", async () => {
  const page = await start([line(-3000, -5000)]);
  await expect.poll(() => isInked(page, [124, 25])).toBe(true);
});

it("keeps the drawing in place when the sheet is resized", async () => {
  const page = await start([line(100)]);
  await showsInk(page, [200, 100]);
  await page.evaluate(() => {
    document.getElementById("root")!.style.width = "800px";
  });
  const isResized = () =>
    page
      .locator("canvas")
      .evaluate((el) => (el as HTMLCanvasElement).width > 700);
  await expect.poll(isResized).toBe(true);
  await showsInk(page, [200, 100]);
});

it("erases the strokes it crosses, as one step", async () => {
  const page = await start([line(30), line(50), line(150)]);
  await page.click("[data-tool=eraser]");
  await mouseDrag(page, [200, 10], [200, 70]);
  expect(await saved(page)).toEqual([line(150)]);
  await page.click("[data-action=undo]");
  expect(await saved(page)).toHaveLength(3);
});

it("draws with a finger until a pen is used, then moves the paper", async () => {
  const page = await start([line(150)]);
  await drag(page, { id: 1, type: "touch" }, [50, 100], [150, 100]);
  expect(await saved(page)).toHaveLength(2);

  const pen: Pointer = { id: 2, type: "pen", pressure: 0.9 };
  await drag(page, pen, [50, 120], [150, 120]);
  const strokes = await saved(page);
  expect(strokes).toHaveLength(3);
  expect(strokes[2]!.points[0]![2]).toBe(0.9);

  await page.waitForTimeout(700);
  await drag(page, { id: 3, type: "touch" }, [50, 150], [50, 90]);
  expect(await saved(page)).toHaveLength(3);
  await showsInk(page, [250, 90]);
});

it("ignores the palm that lands before or beside the pen", async () => {
  const page = await start([line(150)]);
  const palm: Pointer = { id: 1, type: "touch" };
  const pen: Pointer = { id: 2, type: "pen" };

  await point(page, "pointerdown", palm, [200, 180]);
  await point(page, "pointermove", palm, [205, 170]);
  await point(page, "pointerdown", pen, [50, 50]);
  await point(page, "pointermove", palm, [210, 100]);
  await point(page, "pointermove", pen, [150, 50]);
  await point(page, "pointerup", pen, [150, 50]);
  await drag(page, { id: 3, type: "touch" }, [200, 180], [200, 60]);

  expect(await saved(page)).toHaveLength(2);
  await showsInk(page, [250, 150]);
});

it("zooms with two fingers, and leaves no mark", async () => {
  const page = await start([line(150)]);
  const first: Pointer = { id: 1, type: "touch" };
  const second: Pointer = { id: 2, type: "touch" };

  await point(page, "pointerdown", first, [100, 150]);
  await point(page, "pointerdown", second, [200, 150]);
  await point(page, "pointermove", second, [300, 150]);
  await point(page, "pointerup", second, [300, 150]);
  await point(page, "pointerup", first, [100, 150]);

  expect(await saved(page)).toHaveLength(1);
  expect(await page.textContent("[data-action=showAll]")).toBe("200%");
});

it("rounds a circle of few, shaky samples, and keeps its ends", () => {
  const RADIUS = 40;
  const points = Array.from({ length: 25 }, (_, i): InkPoint => {
    const angle = (i / 24) * 1.9 * Math.PI;
    const shaken = RADIUS + (i % 2 ? 0.7 : -0.7);
    return [shaken * Math.cos(angle), shaken * Math.sin(angle), 0.5];
  });

  const middle = centreLine({ color: "ink", points });
  const errors = middle.map(([x, y]) => Math.abs(Math.hypot(x, y) - RADIUS));

  expect(Math.max(...errors.slice(6, -6))).toBeLessThan(0.8);
  expect(middle[0]!.slice(0, 2)).toEqual(points[0]!.slice(0, 2));
  expect(middle.at(-1)!.slice(0, 2)).toEqual(points.at(-1)!.slice(0, 2));
});
