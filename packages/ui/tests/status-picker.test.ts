import { fileURLToPath } from "node:url";

import { chromium, type Browser, type Page } from "playwright";
import { build } from "vite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { shiftInto } from "../src/pop-menu.ts";
import { tipStart } from "../src/status-picker.ts";

const choice = (value: string, label: string, isCurrent: boolean) => `
  <button data-slot="status-picker-choice" role="menuitemradio" tabindex="-1"
    data-value="${value}" aria-label="${label}" aria-checked="${isCurrent}">
  </button>`;

const PAGE = `
  <span id="root">
    <button data-slot="status-picker-dot" aria-expanded="false">Status</button>
    <span data-slot="status-picker-row" role="menu" inert>
      ${choice("online", "Online", false)}
      ${choice("focus", "Focus", true)}
      ${choice("quiet", "Quiet", false)}
    </span>
    <span data-slot="status-picker-tip"><span data-slot="letters"></span></span>
  </span>
  <button id="other">Other</button>`;

const DOT = "[data-slot=status-picker-dot]";
const CHOICE = "[data-slot=status-picker-choice]";

let script: string;
let browser: Browser;

beforeAll(async () => {
  const entry = new URL("../src/status-picker.ts", import.meta.url);
  const out = await build({
    configFile: false,
    logLevel: "silent",
    build: {
      write: false,
      lib: { entry: fileURLToPath(entry), formats: ["iife"], name: "kit" },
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
    const picked: string[] = [];
    (window as any).kit.statusPicker(document.getElementById("root"), () => ({
      onPick: (value: string) => picked.push(value),
    }));
    Object.assign(window, { picked });
  });
  return page;
}

const look = (page: Page) =>
  page.evaluate(() => ({
    isOpen: document.getElementById("root")!.hasAttribute("data-open"),
    focus:
      document.activeElement!.getAttribute("aria-label") ??
      document.activeElement!.textContent,
    picked: (window as any).picked as string[],
  }));

describe("the row's place", () => {
  it("moves in from either edge of the screen", () => {
    expect(shiftInto(100, 200, 320)).toBe(0);
    expect(shiftInto(200, 330, 320)).toBe(-18);
    expect(shiftInto(-10, 100, 320)).toBe(18);
  });

  it("holds a name over its choice, and inside the row", () => {
    expect(tipStart(100, 40, 200, 10)).toBe(80);
    expect(tipStart(20, 60, 200, 10)).toBe(10);
    expect(tipStart(190, 60, 200, 10)).toBe(130);
    expect(tipStart(100, 240, 200, 10)).toBe(-20);
  });
});

describe("the picker", () => {
  it("opens on the current status, and the keys go round the choices", async () => {
    const page = await start();
    await page.click(DOT);
    expect(await look(page)).toMatchObject({ isOpen: true, focus: "Focus" });

    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    expect((await look(page)).focus).toBe("Online");

    await page.keyboard.press("Enter");
    expect(await look(page)).toEqual({
      isOpen: false,
      focus: "Status",
      picked: ["online"],
    });
    await page.close();
  });

  it("closes without a pick on Escape, and on a press outside", async () => {
    const page = await start();
    await page.click(DOT);
    await page.keyboard.press("Escape");
    expect(await look(page)).toEqual({
      isOpen: false,
      focus: "Status",
      picked: [],
    });

    await page.click(DOT);
    await page.click("#other");
    expect((await look(page)).isOpen).toBe(false);
    await page.close();
  });

  it("says nothing of a pick of the current one", async () => {
    const page = await start();
    await page.click(DOT);
    await page.locator(CHOICE).nth(1).dispatchEvent("click");
    expect(await look(page)).toMatchObject({ isOpen: false, picked: [] });
    await page.close();
  });

  it("does not pick with the second press of a double click", async () => {
    const page = await start();
    await page.click(DOT);
    await page.locator(CHOICE).nth(0).dispatchEvent("click", { detail: 2 });
    expect(await look(page)).toMatchObject({ isOpen: true, picked: [] });
    await page.close();
  });
});
