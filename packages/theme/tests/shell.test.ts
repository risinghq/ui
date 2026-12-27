import { chromium } from "playwright";
import { afterAll, beforeAll, expect, it } from "vitest";

import { bundle, type Files } from "./framework.ts";

const FRAMEWORKS = ["solid", "vue"] as const;

let browser: Awaited<ReturnType<typeof chromium.launch>>;
let solid: Files;
let vue: Files;

beforeAll(async () => {
  [browser, solid, vue] = await Promise.all([
    chromium.launch(),
    bundle("solid", "shell"),
    bundle("vue", "shell"),
  ]);
}, 60_000);
afterAll(() => browser?.close());

// At a 16 px rem the sidebar is bounded by 12rem and 24rem.
it.each(FRAMEWORKS)(
  "gives the sidebar handle its width and range, and arrows change both in %s",
  async (framework) => {
    const files = framework === "vue" ? vue : solid;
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
  },
);

it.each(FRAMEWORKS)(
  "folds the panel away on a phone, and hands focus in and back in %s",
  async (framework) => {
    const files = framework === "vue" ? vue : solid;
    const page = await browser.newPage({
      viewport: { width: 390, height: 800 },
    });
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
      await page
        .getByRole("button", { name: "Close panel" })
        .evaluate(isFocused),
    ).toBe(true);

    await page.keyboard.press("Escape");
    expect(await panel.isVisible()).toBe(false);
    expect(await button.evaluate(isFocused)).toBe(true);

    await page.setViewportSize({ width: 1200, height: 800 });
    await expect.poll(() => button.getAttribute("aria-expanded")).toBe("true");
    expect(await panel.isVisible()).toBe(true);
    await page.close();
  },
);
