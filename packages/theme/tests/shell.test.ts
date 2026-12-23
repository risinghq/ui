import { fileURLToPath } from "node:url";

import solid from "@solidjs/vite-plugin";
import { chromium } from "playwright";
import { build } from "vite";
import { afterAll, beforeAll, expect, it } from "vitest";

let browser: Awaited<ReturnType<typeof chromium.launch>>;
let files: { css: string; js: string };

beforeAll(async () => {
  browser = await chromium.launch();
  const out = await build({
    configFile: false,
    logLevel: "silent",
    plugins: [solid()],
    define: { "process.env.NODE_ENV": '"development"' },
    build: {
      write: false,
      lib: {
        entry: fileURLToPath(
          new URL("../../solid/tests/fixtures/shell.tsx", import.meta.url),
        ),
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
  files = { css, js: result.output[0].code };
}, 60_000);
afterAll(() => browser?.close());

// At a 16 px rem the sidebar is bounded by 12rem and 24rem.
it("gives the sidebar handle its width and range, and arrows change both", async () => {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 600 },
  });
  await page.setContent(`<style>${files.css}</style><div id="root"></div>`);
  await page.addScriptTag({ content: files.js });
  const handle = page.getByRole("separator", { name: "Resize sidebar" });
  const range = () =>
    handle.evaluate((el) =>
      ["aria-valuemin", "aria-valuenow", "aria-valuemax"].map((name) =>
        Number(el.getAttribute(name)),
      ),
    );
  const width = () =>
    page
      .locator(".app-sidebar")
      .evaluate((el) => (el as HTMLElement).offsetWidth);
  const start = await width();
  await expect.poll(range).toEqual([192, start, 384]);

  await handle.focus();
  await page.keyboard.press("ArrowRight");
  const [, now] = await range();
  expect(now).toBeGreaterThan(start);
  expect(await width()).toBe(now);
  await page.close();
});

it("folds the panel away on a phone, and hands focus in and back", async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 800 } });
  await page.setContent(`<style>${files.css}</style><div id="root"></div>`);
  await page.addScriptTag({ content: files.js });
  const button = page.getByRole("button", { name: "Settings" });
  const panel = page.locator(".app-panel");
  const isFocused = (el: Element) => el === document.activeElement;

  await expect.poll(() => button.getAttribute("aria-expanded")).toBe("false");
  expect(await panel.isVisible()).toBe(false);

  await button.click();
  expect(await panel.isVisible()).toBe(true);
  expect(
    await page.getByRole("button", { name: "Close panel" }).evaluate(isFocused),
  ).toBe(true);

  await page.keyboard.press("Escape");
  expect(await panel.isVisible()).toBe(false);
  expect(await button.evaluate(isFocused)).toBe(true);

  await page.setViewportSize({ width: 1200, height: 800 });
  await expect.poll(() => button.getAttribute("aria-expanded")).toBe("true");
  expect(await panel.isVisible()).toBe(true);
  await page.close();
});
