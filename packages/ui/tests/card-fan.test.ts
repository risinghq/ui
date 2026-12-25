import { fileURLToPath } from "node:url";

import { chromium, type Browser, type Page } from "playwright";
import { build } from "vite";
import { afterAll, beforeAll, expect, it } from "vitest";

const card = (name: string) => `
  <li data-slot="card-fan-item" id="${name}">
    <a href="#${name}" style="display: block; height: 40px">${name}</a>
  </li>`;

const PAGE = `
  <div id="fan" style="width: 200px; padding-top: 100px">
    <ul style="margin: 0; padding: 0">${card("one")}${card("two")}</ul>
    <p id="caption" style="height: 40px; margin: 0">Photos</p>
  </div>`;

let script: string;
let browser: Browser;

beforeAll(async () => {
  const out = await build({
    configFile: false,
    logLevel: "silent",
    build: {
      write: false,
      lib: {
        entry: fileURLToPath(new URL("../src/card-fan.ts", import.meta.url)),
        formats: ["iife"],
        name: "fan",
      },
    },
  });
  const [result] = Array.isArray(out) ? out : [out];
  if (!("output" in result)) throw new Error("no output");
  script = result.output[0].code;
  browser = await chromium.launch();
});

afterAll(() => browser?.close());

async function start(hasTouch = false): Promise<Page> {
  const context = await browser.newContext({ hasTouch });
  const page = await context.newPage();
  await page.setContent(PAGE);
  await page.addScriptTag({ content: script });
  await page.evaluate(() => {
    const root = document.getElementById("fan")!;
    Object.assign(window, { end: (window as any).fan.cardFan(root) });
  });
  return page;
}

/** "shut", "open", or "open" with the id of the lifted card. */
const state = (page: Page) =>
  page.evaluate(() => {
    if (!document.querySelector("#fan[data-open]")) return "shut";
    const lifted = [...document.querySelectorAll("[data-active]")];
    return ["open", ...lifted.map((item) => item.id)].join(" ");
  });

const hash = (page: Page) => page.evaluate(() => location.hash);

it("opens under the pointer, lifts the card it moves to and shuts behind it", async () => {
  const page = await start();
  await page.mouse.move(100, 50);
  expect(await state(page), "the room above the cards").toBe("shut");
  await page.hover("#caption");
  expect(await state(page)).toBe("open");
  await page.hover("#two");
  expect(await state(page)).toBe("open two");
  await page.hover("#one");
  expect(await state(page)).toBe("open one");
  await page.mouse.move(600, 500);
  expect(await state(page)).toBe("shut");
});

it("opens with Tab, and stays open for the focus when the pointer leaves", async () => {
  const page = await start();
  await page.keyboard.press("Tab");
  expect(await state(page)).toBe("open one");
  await page.hover("#two");
  await page.mouse.move(600, 500);
  expect(await state(page)).toBe("open one");
  await page.keyboard.press("Escape");
  expect(await state(page)).toBe("shut");
});

it("a finger opens, then lifts, then follows the link", async () => {
  const page = await start(true);
  await page.tap("#two a");
  expect([await state(page), await hash(page)]).toEqual(["open", ""]);
  await page.tap("#two a");
  expect([await state(page), await hash(page)]).toEqual(["open two", ""]);
  await page.tap("#two a");
  expect(await hash(page)).toBe("#two");
  await page.touchscreen.tap(600, 500);
  expect(await state(page)).toBe("shut");
});

it("teardown shuts the deck and lets go of the pointer", async () => {
  const page = await start();
  await page.hover("#two");
  await page.evaluate(() => (window as any).end());
  expect(await state(page)).toBe("shut");
  await page.hover("#one");
  expect(await state(page)).toBe("shut");
});
