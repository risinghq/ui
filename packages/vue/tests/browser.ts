// Runs Vue parts in Chromium. A test mounts a scene with `kit`, which holds
// what fixture.ts exports, and drives the page as a person would.

import { fileURLToPath } from "node:url";

import { chromium, type Browser, type Page } from "playwright";
import { build, type InlineConfig } from "vite";
import { afterAll, beforeAll } from "vitest";

import { vueFromSolid } from "../../../scripts/vue-from-solid/vite.ts";
import type * as Fixture from "./fixture.ts";

declare global {
  interface Window {
    kit: typeof Fixture;
    /** What a scene records for the test to read. */
    seen: unknown[];
  }
}

const ADDRESS = "http://kit.test/";
const PAGE = '<!doctype html><div id="app"></div>';

async function bundle(entry: string, config: InlineConfig): Promise<string> {
  const out = await build({
    configFile: false,
    ...config,
    logLevel: "silent",
    define: {
      "process.env.NODE_ENV": JSON.stringify("development"),
      "import.meta.url": JSON.stringify(ADDRESS),
      __VUE_OPTIONS_API__: "true",
      __VUE_PROD_DEVTOOLS__: "false",
      __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: "true",
    },
    build: {
      write: false,
      minify: false,
      // A demo may load a part when it is needed; here it is one script.
      rolldownOptions: { output: { codeSplitting: false } },
      lib: {
        entry: fileURLToPath(new URL(entry, import.meta.url)),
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
 * `scene` run in it. `entry` is the file `kit` holds, beside this one, and
 * `config` compiles it. */
export function useBrowser(
  entry = "fixture.ts",
  config: InlineConfig = { plugins: [vueFromSolid()] },
) {
  let browser: Browser;
  let script: string;

  beforeAll(async () => {
    [browser, script] = await Promise.all([
      chromium.launch(),
      bundle(entry, config),
    ]);
  });
  afterAll(() => browser?.close());

  return async function open(
    scene: () => void,
    options: { hasTouch?: boolean } = {},
  ): Promise<Page> {
    const page = await browser.newPage(options);
    page.setDefaultTimeout(5_000);
    await page.route("**", (route) =>
      route.request().url() === ADDRESS
        ? route.fulfill({ contentType: "text/html", body: PAGE })
        : route.abort(),
    );
    await page.goto(ADDRESS);
    await page.addScriptTag({ content: script });
    await page.evaluate(() => {
      window.seen = [];
    });
    await page.evaluate(scene);
    return page;
  };
}

export const seen = (page: Page) => page.evaluate(() => window.seen);
