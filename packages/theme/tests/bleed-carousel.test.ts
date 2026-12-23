import { fileURLToPath } from "node:url";

import solid from "@solidjs/vite-plugin";
import { chromium, type Page } from "playwright";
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
          new URL(
            "../../solid/tests/fixtures/bleed-carousel.tsx",
            import.meta.url,
          ),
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
it("rests the next slide at the page column and stays there", async () => {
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
  const lefts = await trace(page, 2000);
  const settled = lefts.slice(-60);
  expect(new Set(settled)).toEqual(new Set([220]));
  await page.close();
});
