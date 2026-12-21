import { fileURLToPath } from "node:url";

import solid from "@solidjs/vite-plugin";
import { chromium, type BrowserContextOptions, type Page } from "playwright";
import { build } from "vite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

let browser: Awaited<ReturnType<typeof chromium.launch>>;
beforeAll(async () => {
  browser = await chromium.launch();
});
afterAll(() => browser?.close());

/** The fixture that renders two buttons, as one script and one sheet. */
async function bundle(framework: string) {
  const fixture = `../../${framework}/tests/fixtures/measured-marquee.tsx`;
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

/** Two 100px buttons with 50px gaps, so one group is 300px long. */
const SIZES = `
  #root { width: 400px; --marquee-gap: 50px }
  button { box-sizing: border-box; width: 100px }
`;

/** The groups in the row, how much they cover, and where the slide is. */
const measure = (page: Page) =>
  page.evaluate(() => {
    const track = document.querySelector('[data-slot="marquee-track"]')!;
    const [slide] = track.getAnimations();
    const { duration } = slide.effect!.getComputedTiming();
    return {
      copies: track.children.length,
      width: track.getBoundingClientRect().width,
      seconds: Number(duration) / 1000,
      progress: Number(slide.currentTime) / Number(duration),
      state: slide.playState,
    };
  });

describe.each(["react", "solid"])("the %s measured marquee", (framework) => {
  let files: Awaited<ReturnType<typeof bundle>>;
  beforeAll(async () => {
    files = await bundle(framework);
  }, 60_000);

  async function open(options: BrowserContextOptions = {}): Promise<Page> {
    const page = await browser.newPage(options);
    await page.setContent(
      `<style>${files.css}${SIZES}</style><div id="root"></div>`,
    );
    await page.addScriptTag({ content: files.js });
    await page.locator('[data-slot="marquee"]').waitFor({ timeout: 5000 });
    return page;
  }

  it("covers the row at every width and slides at the speed", async () => {
    const page = await open();
    const at = () => measure(page);
    await expect.poll(at).toMatchObject({ copies: 3, width: 900, seconds: 3 });

    await page.addStyleTag({ content: "#root { width: 1000px }" });
    await expect.poll(at).toMatchObject({ copies: 5, width: 1500, seconds: 3 });
    await page.close();
  });

  it("centres its items in a taller row", async () => {
    const page = await open();
    await page.addStyleTag({
      content: '[data-slot="marquee"] { height: 200px }',
    });
    const middle = (selector: string) =>
      page
        .locator(selector)
        .first()
        .evaluate((el) => {
          const box = el.getBoundingClientRect();
          return box.top + box.height / 2;
        });
    expect(await middle("button")).toBe(await middle('[data-slot="marquee"]'));
    await page.close();
  });

  it("keeps its place when an item grows", async () => {
    const page = await open();
    await expect.poll(() => measure(page)).toMatchObject({ seconds: 3 });
    await page.evaluate(() => {
      const track = document.querySelector('[data-slot="marquee-track"]')!;
      const [slide] = track.getAnimations();
      slide.pause();
      slide.currentTime = 1500;
    });
    await page.addStyleTag({ content: "button { width: 250px }" });
    await expect
      .poll(() => measure(page))
      .toMatchObject({ copies: 2, seconds: 6, progress: 0.5 });
    await page.close();
  });

  it("runs under the mouse and holds while focus is inside", async () => {
    const page = await open();
    await page.hover('[data-slot="marquee"]');
    expect((await measure(page)).state).toBe("running");
    await page.keyboard.press("Tab");
    expect((await measure(page)).state).toBe("paused");
    await page.close();
  });

  it("slides only while it is on screen", async () => {
    const page = await open();
    const state = async () => (await measure(page)).state;
    await page.addStyleTag({ content: "#root { margin-top: 200vh }" });
    await expect.poll(state).toBe("paused");
    const { progress } = await measure(page);

    await page.evaluate(() =>
      document.querySelector("#root")!.scrollIntoView(),
    );
    await expect.poll(state).toBe("running");
    const resumed = (await measure(page)).progress - progress;
    expect(resumed).toBeLessThan(0.3);
    await page.close();
  });

  it("holds still and shows no copy under reduced motion", async () => {
    const page = await open({ reducedMotion: "reduce" });
    expect(
      await page.evaluate(() => ({
        shown: [
          ...document.querySelectorAll('[data-slot="marquee-group"]'),
        ].filter((group) => group.checkVisibility()).length,
        moving: document.getAnimations().length,
      })),
    ).toEqual({ shown: 1, moving: 0 });
    await page.close();
  });
});
