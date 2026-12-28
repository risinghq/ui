import { chromium, type Page } from "playwright";
import { afterAll, beforeAll, it } from "vitest";

import { bundle, type Files } from "./framework.ts";

const FRAMEWORKS = ["solid", "vue"] as const;

let browser: Awaited<ReturnType<typeof chromium.launch>>;
let solid: Files;
let vue: Files;

beforeAll(async () => {
  [browser, solid, vue] = await Promise.all([
    chromium.launch(),
    bundle("solid", "bleed-carousel"),
    bundle("vue", "bleed-carousel"),
  ]);
}, 60_000);
afterAll(() => browser?.close());

/** The second slide's left edge, sampled every frame for `duration` ms. */
function trace(page: Page, duration: number): Promise<number[]> {
  return page.evaluate(
    (until) =>
      new Promise<number[]>((resolve) => {
        const second = document.querySelectorAll(
          '[data-slot="carousel-item"]',
        )[1];
        const lefts: number[] = [];
        const start = performance.now();
        (function frame() {
          lefts.push(Math.round(second.getBoundingClientRect().left));
          if (performance.now() - start < until) requestAnimationFrame(frame);
          else resolve(lefts);
        })();
      }),
    duration,
  );
}

// A 1000 px window with a 600 px column and a 20 px margin puts the column's
// edge at 220 px.
it.concurrent.for(FRAMEWORKS)(
  "rests the next slide at the page column and stays there in %s",
  async (framework, { expect }) => {
    const files = framework === "vue" ? vue : solid;
    const page = await browser.newPage({
      viewport: { width: 1000, height: 400 },
    });
    await page.setContent(
      `<style>${files.css}</style><div id="root" style="--page-width: 600px; --page-margin: 20px; --carousel-slide: 300px"></div>`,
    );
    await page.addScriptTag({ content: files.js });
    const first = page.locator('[data-slot="carousel-item"]').first();
    expect((await first.boundingBox())?.x).toBe(220);

    await page.getByRole("button", { name: "Next slide" }).click();
    const second = page.locator('[data-slot="carousel-item"]').nth(1);
    await expect
      .poll(async () => Math.round((await second.boundingBox())!.x))
      .toBe(220);
    expect(new Set(await trace(page, 1000))).toEqual(new Set([220]));
    await page.close();
  },
);
