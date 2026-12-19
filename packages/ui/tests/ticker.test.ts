import { fileURLToPath } from "node:url";

import { chromium } from "playwright";
import { build } from "vite";
import { afterAll, beforeAll, expect, it } from "vitest";

const ENTRY = fileURLToPath(new URL("../src/ticker.ts", import.meta.url));

let script: string;
let browser: Awaited<ReturnType<typeof chromium.launch>>;

beforeAll(async () => {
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
  script = result.output[0].code;
  browser = await chromium.launch();
});
afterAll(() => browser?.close());

it.each([
  { value: 3.1, options: {}, last: "3.1", step: /^\d\.\d$/ },
  { value: 12400, options: {}, last: "12,400", step: /^[\d,]+$/ },
  {
    value: 48.2,
    options: { style: "currency", currency: "USD" },
    last: "$48.20",
    step: /^\$\d+\.\d\d$/,
  },
])(
  "counts to $last in its own digits",
  async ({ value, options, last, step }) => {
    const page = await browser.newPage();
    await page.setContent(
      `<span id="root"><span data-slot="ticker-value">${last}</span></span><script>${script}</script>`,
    );
    await page.evaluate(`
    window.seen = [];
    const root = document.querySelector("#root");
    new MutationObserver(() => seen.push(root.textContent))
      .observe(root, { subtree: true, childList: true, characterData: true });
    kit.ticker(root, ${value}, {
      duration: 200,
      format: new Intl.NumberFormat("en-US", ${JSON.stringify(options)}),
    });
  `);
    await expect
      .poll(() => page.evaluate("seen.length > 2 && seen.at(-1)"))
      .toBe(last);
    const seen = (await page.evaluate("seen")) as string[];
    expect(new Set(seen).size).toBeGreaterThan(2);
    for (const text of seen) expect(text).toMatch(step);
    await page.close();
  },
);
