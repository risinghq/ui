import { chromium, type BrowserContextOptions, type Page } from "playwright";
import { afterAll, beforeAll, describe, it } from "vitest";

import { bundle, FRAMEWORKS, type Files } from "./framework.ts";

let browser: Awaited<ReturnType<typeof chromium.launch>>;
beforeAll(async () => {
  browser = await chromium.launch();
});
afterAll(() => browser?.close());

const active = (page: Page) =>
  page.locator('[data-slot="carousel-item"][data-active]').textContent();

/** Whether no slide turns in 500 ms, which fits two turns of 200 ms. */
async function holds(page: Page): Promise<boolean> {
  // A turn that had already begun may still land.
  await page.waitForTimeout(150);
  return page.evaluate(
    () =>
      new Promise<boolean>((resolve) => {
        const turns = new MutationObserver(() => resolve(false));
        turns.observe(document.body, {
          subtree: true,
          attributeFilter: ["data-active"],
        });
        setTimeout(() => resolve(true), 500);
      }),
  );
}

async function load(
  files: Files,
  options: BrowserContextOptions = {},
): Promise<Page> {
  const page = await browser.newPage(options);
  await page.setContent(
    `<style>${files.css}</style><div id="root" style="width: 400px"></div>`,
  );
  await page.addScriptTag({ content: files.js });
  await page.locator('[data-slot="carousel"]').waitFor({ timeout: 5000 });
  return page;
}

// These tests mostly wait for slides to turn, so they run at the same time.
describe.concurrent.each(FRAMEWORKS)("the %s fade carousel", (framework) => {
  let files: Files;
  beforeAll(async () => {
    files = await bundle(framework, "fade-carousel");
  }, 60_000);

  const open = (options?: BrowserContextOptions) => load(files, options);

  it("stacks the slides, shows one, and turns past the last", async ({
    expect,
  }) => {
    const page = await open();
    const boxes = await page
      .locator('[data-slot="carousel-item"]')
      .evaluateAll((items) =>
        items.map((item) => JSON.stringify(item.getBoundingClientRect())),
      );
    expect(new Set(boxes).size).toBe(1);

    const seen: (string | null)[] = [];
    await expect
      .poll(
        async () => {
          const now = await active(page);
          if (now !== seen.at(-1)) seen.push(now);
          return seen.join();
        },
        { interval: 20 },
      )
      .toMatch(/Two,Three,One/);
    await page.close();
  });

  it("holds under the mouse and goes on after it leaves", async ({
    expect,
  }) => {
    const page = await open();
    await page.hover('[data-slot="carousel-viewport"]');
    expect(await holds(page)).toBe(true);
    await page.mouse.move(700, 590);
    expect(await holds(page)).toBe(false);
    await page.close();
  });

  it("stops for good once a reader tabs in or picks a slide", async ({
    expect,
  }) => {
    const page = await open();
    await page.keyboard.press("Tab");
    expect(await holds(page)).toBe(true);

    await page.getByRole("tab", { name: "One" }).click();
    await page.keyboard.press("End");
    expect(await active(page)).toBe("Three");
    expect(await page.evaluate(() => document.activeElement?.ariaLabel)).toBe(
      "Three",
    );
    const next = page.getByRole("button", { name: "Next slide" });
    expect(await next.getAttribute("aria-disabled")).toBe("true");
    await page.close();
  });

  it("does not start by itself under reduced motion", async ({ expect }) => {
    const page = await open({ reducedMotion: "reduce" });
    expect(await holds(page)).toBe(true);
    await page.close();
  });
});

describe.concurrent.each(FRAMEWORKS)(
  "the %s fade carousel with a controlled playing",
  (framework) => {
    let files: Files;
    beforeAll(async () => {
      files = await bundle(framework, "fade-carousel-controlled");
    }, 60_000);

    const reported = (page: Page) => page.locator("output").textContent();

    it("rotates as the caller says, even under reduced motion", async ({
      expect,
    }) => {
      const page = await load(files, { reducedMotion: "reduce" });
      expect(await holds(page)).toBe(false);
      await page.close();
    });

    it("stops and starts with the caller without reporting it", async ({
      expect,
    }) => {
      const page = await load(files);
      const toggle = page.getByRole("button", { name: "Toggle" });
      await toggle.click();
      await expect.poll(() => holds(page)).toBe(true);
      await toggle.click();
      await expect.poll(() => holds(page)).toBe(false);
      expect(await reported(page)).toBe("");
      await page.close();
    });

    it("reports once when the reader changes the slide", async ({ expect }) => {
      const page = await load(files);
      // The arrows are off at the ends, where a turn may have left it.
      await page.getByRole("tab", { name: "Two" }).click();
      await page.mouse.move(700, 590);
      await expect.poll(() => holds(page)).toBe(true);
      await page.getByRole("tab", { name: "One" }).click();
      expect(await reported(page)).toBe("false");
      await page.close();
    });
  },
);
