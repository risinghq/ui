import { fileURLToPath } from "node:url";

import { chromium, type Page } from "playwright";
import { build } from "vite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const ENTRY = fileURLToPath(new URL("../src/typewriter.ts", import.meta.url));

async function bundle(): Promise<string> {
  const out = await build({
    configFile: false,
    logLevel: "silent",
    build: {
      write: false,
      minify: false,
      lib: { entry: ENTRY, formats: ["iife"], name: "kit" },
    },
  });
  const [result] = Array.isArray(out) ? out : [out];
  if (!("output" in result)) throw new Error("no output");
  return result.output[0].code;
}

const PAGE = `
  <input id="field" style="width:240px;font:16px monospace;padding:0 8px;box-sizing:border-box">
  <div style="height:3000px"></div>`;

const LONG = "a prompt far too long to fit in a field this narrow at all";

let script: string;
let browser: Awaited<ReturnType<typeof chromium.launch>>;

beforeAll(async () => {
  script = await bundle();
  browser = await chromium.launch();
});
afterAll(() => browser?.close());

/** Records every placeholder the field shows. */
async function open(motion: "reduce" | null = null) {
  const page = await browser.newPage();
  await page.emulateMedia({ reducedMotion: motion ?? "no-preference" });
  await page.setContent(`${PAGE}<script>${script}</script>`);
  await page.evaluate(`
    window.field = document.getElementById("field");
    window.seen = [];
    new MutationObserver(() => seen.push(field.placeholder))
      .observe(field, { attributeFilter: ["placeholder"] });
    window.writer = kit.typewriter(field, {
      prompts: ["find docs", ${JSON.stringify(LONG)}, "map site"],
      type: 5, hold: 60, erase: 5,
    });
  `);
  return page;
}

const seen = (page: Page): Promise<string[]> => page.evaluate("seen");
const placeholder = (page: Page) => page.evaluate("field.placeholder");

describe("typewriter", () => {
  it("types, holds and erases each prompt that fits", async () => {
    const page = await open();
    await expect
      .poll(async () => (await seen(page)).includes("map site"))
      .toBe(true);
    const shown = await seen(page);
    expect(shown).toContain("f");
    expect(shown).toContain("find docs");
    expect(shown.some((text) => text.startsWith("a prompt"))).toBe(false);
    await page.close();
  });

  it("rests on the whole prompt while the field has focus or text", async () => {
    const page = await open();
    await page.focus("#field");
    // The prompts change every 150 ms, so a slow machine may focus on the next.
    expect(["find docs", "map site"]).toContain(await placeholder(page));
    await page.evaluate("seen.length = 0");
    await page.waitForTimeout(200);
    expect(await seen(page)).toEqual([]);

    await page.fill("#field", "x");
    await page.evaluate("field.blur()");
    await page.waitForTimeout(200);
    expect(await seen(page)).toEqual([]);

    await page.fill("#field", "");
    await page.evaluate("field.blur()");
    await expect.poll(async () => (await seen(page)).length).toBeGreaterThan(0);
    await page.close();
  });

  it("holds off screen", async () => {
    const page = await open();
    await page.evaluate(() => window.scrollTo(0, 2000));
    await page.waitForTimeout(100);
    await page.evaluate("seen.length = 0");
    await page.waitForTimeout(200);
    expect(await seen(page)).toEqual([]);
    await page.close();
  });

  it("shows the first prompt and never types with motion off", async () => {
    const page = await open("reduce");
    await page.waitForTimeout(200);
    expect(await placeholder(page)).toBe("find docs");
    expect(new Set(await seen(page))).toEqual(new Set(["find docs"]));
    await page.close();
  });

  it("starts over on new prompts", async () => {
    const page = await open("reduce");
    await page.evaluate(`writer.setPrompts(["crawl docs"])`);
    expect(await placeholder(page)).toBe("crawl docs");
    await page.close();
  });
});
