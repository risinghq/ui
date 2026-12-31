import { fileURLToPath } from "node:url";

import { chromium, type Page } from "playwright";
import { build } from "vite";
import { afterAll, beforeAll, beforeEach, expect, it } from "vitest";

const PAGE = `
  <div style="position: relative; isolation: isolate; --page-turn-duration: 60s">
    <div id="page" style="width: 200px; height: 200px">
      <p id="top" style="height: 100px; margin: 0">old top</p>
      <p id="foot" style="height: 100px; margin: 0">old foot</p>
    </div>
  </div>`;

let script: string;
let browser: Awaited<ReturnType<typeof chromium.launch>>;
let page: Page;

beforeAll(async () => {
  const out = await build({
    configFile: false,
    logLevel: "silent",
    build: {
      write: false,
      minify: false,
      lib: {
        entry: fileURLToPath(new URL("../src/page-turn.ts", import.meta.url)),
        formats: ["iife"],
        name: "turning",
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
  await page.evaluate(() => {
    const el = document.getElementById("page")!;
    const turner = (window as any).turning.pageTurner(el);
    Object.assign(window, {
      turn: (direction: 1 | -1, text: string) => {
        turner.turn(direction);
        document.getElementById("foot")!.textContent = text;
      },
      layers: () => [...el.parentElement!.children].slice(1) as HTMLElement[],
    });
  });
});

/** What lies over the page: the sheets, and what they print. */
function layers() {
  return page.evaluate(() => {
    const all = (window as any).layers() as HTMLElement[];
    const sheets = all.filter((el) => el.dataset.slot === "page-turn");
    return {
      sheets: sheets.length,
      text: [
        ...new Set(
          sheets.flatMap((el) => el.textContent!.match(/(old|new) \w+/g) ?? []),
        ),
      ].sort(),
      hidden: all.every((el) => el.inert && el.ariaHidden === "true"),
      ids: all.flatMap((el) => [...el.querySelectorAll("[id]")]).length,
    };
  });
}

const turn = (direction: 1 | -1, text: string) =>
  page.evaluate(([d, t]) => (window as any).turn(d, t), [direction, text]);

it("carries the old page away on a sheet no reader can reach, then clears it", async () => {
  await turn(1, "new foot");
  expect(await layers()).toEqual({
    sheets: 1,
    text: ["old foot", "old top"],
    hidden: true,
    ids: 0,
  });

  await page.evaluate(() => {
    for (const animation of document.getAnimations()) animation.finish();
  });
  await expect.poll(async () => (await layers()).sheets).toBe(0);
});

it("brings the page before back on a sheet that prints the new content", async () => {
  await turn(-1, "new foot");
  await expect.poll(async () => (await layers()).sheets).toBe(1);
  expect((await layers()).text).toContain("new foot");
});

it("stacks quick turns up to three, and ends them when the turn reverses", async () => {
  for (const text of ["new 1", "new 2", "new 3", "new 4"]) void turn(1, text);
  await expect.poll(async () => (await layers()).sheets).toBe(3);
  await turn(-1, "new 3");
  await expect.poll(async () => (await layers()).sheets).toBe(1);
});

it("changes the page at once when motion is off", async () => {
  await page.evaluate(() => (document.documentElement.dataset.motion = "off"));
  await turn(1, "new foot");
  expect((await layers()).sheets).toBe(0);
});
