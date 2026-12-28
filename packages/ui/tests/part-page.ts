import { fileURLToPath } from "node:url";

import { chromium, type Browser, type Page } from "playwright";
import { build } from "vite";
import { afterAll, beforeAll } from "vitest";

/**
 * Bundles a part's module, which a page then holds as `kit`. Returns what opens
 * such a page with the part's markup in it.
 */
export function partPages(
  module: string,
  markup: string,
): (before?: (page: Page) => Promise<unknown>) => Promise<Page> {
  let script: string;
  let browser: Browser;

  beforeAll(async () => {
    const entry = new URL(`../src/${module}.ts`, import.meta.url);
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

  return async (before) => {
    const page = await browser.newPage();
    await before?.(page);
    await page.setContent(markup);
    await page.addScriptTag({ content: script });
    return page;
  };
}

/** Clicks an element `at` a set time, so that no test waits for a clock. */
export const clickAt = (page: Page, selector: string, at: number) =>
  page.evaluate(
    ([to, time]) => {
      const event = new MouseEvent("click", { bubbles: true, detail: 1 });
      Object.defineProperty(event, "timeStamp", { value: time });
      document.querySelector(to)!.dispatchEvent(event);
    },
    [selector, at] as const,
  );
