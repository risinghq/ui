// Runs Vue parts in Chromium. A test mounts a scene with `kit`, which holds
// what fixture.ts exports, and drives the page as a person would.

import { fileURLToPath } from "node:url";

import { chromium, type Browser, type Page } from "playwright";
import { build } from "vite";
import { afterAll, beforeAll } from "vitest";

import type * as Fixture from "./fixture.ts";

declare global {
  interface Window {
    kit: typeof Fixture;
    /** What a scene records for the test to read. */
    seen: unknown[];
  }
}

async function bundle(): Promise<string> {
  const out = await build({
    configFile: false,
    logLevel: "silent",
    define: {
      "process.env.NODE_ENV": JSON.stringify("development"),
      __VUE_OPTIONS_API__: "true",
      __VUE_PROD_DEVTOOLS__: "false",
      __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: "true",
    },
    build: {
      write: false,
      minify: false,
      lib: {
        entry: fileURLToPath(new URL("fixture.ts", import.meta.url)),
        formats: ["iife"],
        name: "kit",
      },
    },
  });
  const [result] = Array.isArray(out) ? out : [out];
  if (!("output" in result)) throw new Error("no output");
  return result.output[0].code;
}

/** Opens a page for the tests of one file. `open()` gives each a fresh one with
 * `scene` run in it. */
export function useBrowser() {
  let browser: Browser;
  let script: string;

  beforeAll(async () => {
    [browser, script] = await Promise.all([chromium.launch(), bundle()]);
  });
  afterAll(() => browser?.close());

  return async function open(
    scene: () => void,
    options: { hasTouch?: boolean } = {},
  ): Promise<Page> {
    const page = await browser.newPage(options);
    page.setDefaultTimeout(5_000);
    await page.setContent('<!doctype html><div id="app"></div>');
    await page.addScriptTag({ content: script });
    await page.evaluate(() => {
      window.seen = [];
    });
    await page.evaluate(scene);
    return page;
  };
}

export const seen = (page: Page) => page.evaluate(() => window.seen);
