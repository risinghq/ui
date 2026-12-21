import { fileURLToPath } from "node:url";

import solid from "@solidjs/vite-plugin";
import { chromium, type Page } from "playwright";
import { build } from "vite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

let browser: Awaited<ReturnType<typeof chromium.launch>>;
beforeAll(async () => {
  browser = await chromium.launch();
});
afterAll(() => browser?.close());

async function bundle(framework: string) {
  const fixture = `../../${framework}/tests/fixtures/canvas.tsx`;
  const out = await build({
    configFile: false,
    logLevel: "silent",
    plugins: framework === "solid" ? [solid()] : [],
    define: { "process.env.NODE_ENV": '"development"' },
    build: {
      write: false,
      lib: {
        entry: fileURLToPath(new URL(fixture, import.meta.url)),
        formats: ["iife"],
        name: "kit",
      },
    },
  });
  const [result] = Array.isArray(out) ? out : [out];
  if (!("output" in result)) throw new Error("no output");
  let css = "";
  for (const file of result.output)
    if (file.type === "asset") css += String(file.source);
  return { css, js: result.output[0].code };
}

const shapes = (page: Page) =>
  page.locator('[data-slot="canvas-shape"]').count();
const focusInCanvas = (page: Page) =>
  page.evaluate(
    () => !!document.activeElement?.closest('[data-slot="canvas"]'),
  );

describe.each(["react", "solid"])("the %s canvas", (framework) => {
  let files: Awaited<ReturnType<typeof bundle>>;
  beforeAll(async () => {
    files = await bundle(framework);
  }, 60_000);

  it("keeps focus when an undo removes the focused shape", async () => {
    const page = await browser.newPage();
    await page.setContent(
      `<style>${files.css}</style><div id="root" style="width: 600px"></div>`,
    );
    await page.addScriptTag({ content: files.js });
    const surface = page.locator('[data-slot="canvas-surface"]');
    await surface.waitFor({ timeout: 5000 });
    const box = (await surface.boundingBox())!;

    await surface.focus();
    await page.keyboard.press("r");
    await page.mouse.move(box.x + 100, box.y + 100);
    await page.mouse.down();
    await page.mouse.move(box.x + 220, box.y + 180, { steps: 5 });
    await page.mouse.up();
    await page.locator('[data-slot="canvas-shape"]').first().focus();
    expect(await shapes(page)).toBe(1);

    await page.keyboard.press("Control+z");
    await expect.poll(() => shapes(page)).toBe(0);
    await expect.poll(() => focusInCanvas(page)).toBe(true);
    await page.keyboard.press("Control+Shift+z");
    await expect.poll(() => shapes(page)).toBe(1);
    await page.close();
  });
});
