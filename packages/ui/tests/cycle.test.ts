import { fileURLToPath } from "node:url";

import { chromium, type Page } from "playwright";
import { build } from "vite";
import { afterAll, beforeAll, describe, it } from "vitest";

const ENTRY = fileURLToPath(new URL("../src/rotator.ts", import.meta.url));

/** The entry as one script that puts its exports on window.kit. */
async function bundle(): Promise<string> {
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
  return result.output[0].code;
}

/** Silent 8-bit mono PCM, which every Chromium build can play. */
function silence(seconds: number): string {
  const rate = 8000;
  const size = rate * seconds;
  const wav = Buffer.alloc(44 + size, 128);
  wav.write("RIFF", 0);
  wav.writeUInt32LE(36 + size, 4);
  wav.write("WAVEfmt ", 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(rate, 24);
  wav.writeUInt32LE(rate, 28);
  wav.writeUInt16LE(1, 32);
  wav.writeUInt16LE(8, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(size, 40);
  return `data:audio/wav;base64,${wav.toString("base64")}`;
}

const PAGE = `
  <span data-slot="rotator">
    <span data-slot="rotator-word" data-current>one</span>
    <span data-slot="rotator-word">two</span>
    <span data-slot="rotator-word">three</span>
  </span>
  <audio muted loop src="${silence(2)}"></audio>
  <div style="height:3000px"></div>`;

let script: string;
let browser: Awaited<ReturnType<typeof chromium.launch>>;

beforeAll(async () => {
  script = await bundle();
  browser = await chromium.launch();
});
afterAll(() => browser?.close());

/** Opens the page and starts the rotator on `clock`, a JS expression. */
async function open(clock: string): Promise<Page> {
  const page = await browser.newPage();
  await page.setContent(`${PAGE}<script>${script}</script>`);
  await page.evaluate(`
    window.seen = [];
    const root = document.querySelector('[data-slot="rotator"]');
    window.media = document.querySelector("audio");
    new MutationObserver(() => {
      const word = root.querySelector("[data-current]").textContent;
      if (word !== seen.at(-1)) seen.push(word);
    }).observe(root, { subtree: true, attributeFilter: ["data-current"] });
    window.stop = kit.rotator(root, ${clock});
  `);
  return page;
}

const word = (page: Page) =>
  page.locator('[data-slot="rotator-word"][data-current]').textContent();

const seek = (page: Page, time: number) =>
  page.evaluate((to) => {
    document.querySelector("audio")!.currentTime = to;
  }, time);

// These tests mostly wait for words to turn, so they run at the same time.
describe.concurrent("cycle", () => {
  it("advances on its interval, and not while off screen", async ({
    expect,
  }) => {
    const page = await open("100");
    await expect
      .poll(() => page.evaluate("seen.slice(0, 3).join()"))
      .toBe("two,three,one");

    await page.evaluate(() => window.scrollTo(0, 2000));
    await page.waitForTimeout(300);
    const held = await word(page);
    await page.waitForTimeout(300);
    expect(await word(page)).toBe(held);
    await page.close();
  });

  it("holds an interval's word while motion is off", async ({ expect }) => {
    const page = await open("100");
    await expect.poll(() => page.evaluate("seen.length")).toBeGreaterThan(1);

    await page.evaluate(
      () => (document.documentElement.dataset.motion = "off"),
    );
    const held = await word(page);
    await page.waitForTimeout(300);
    expect(await word(page)).toBe(held);

    await page.evaluate(() => delete document.documentElement.dataset.motion);
    await expect.poll(() => word(page)).not.toBe(held);
    await page.close();
  });

  it("shows the word of a paused clip's time, either way it seeks", async ({
    expect,
  }) => {
    const page = await open("{ media, cues: [0.5, 1, 1.5] }");
    await expect
      .poll(() => page.evaluate("media.readyState"))
      .toBeGreaterThan(0);
    await seek(page, 1.2);
    await expect.poll(() => word(page)).toBe("three");
    await seek(page, 0.5);
    await expect.poll(() => word(page)).toBe("two");
    await seek(page, 1.6);
    await expect.poll(() => word(page)).toBe("one");
    await page.close();
  });

  it("keeps to a playing clip through its loop, until stopped", async ({
    expect,
  }) => {
    const page = await open("{ media, cues: [0.5, 1, 1.5] }");
    await page.evaluate("media.play()");
    await expect
      .poll(() => page.evaluate("seen.slice(0, 5).join()"), { timeout: 8000 })
      .toBe("two,three,one,two,three");

    await page.evaluate("stop(); media.pause()");
    const held = await word(page);
    await seek(page, held === "two" ? 1.2 : 0.7);
    await page.waitForTimeout(200);
    expect(await word(page)).toBe(held);
    await page.close();
  });
});
