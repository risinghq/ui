import { fileURLToPath } from "node:url";

import { chromium, type Browser, type Page } from "playwright";
import { build } from "vite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const ENTRY = fileURLToPath(new URL("../src/tabs.ts", import.meta.url));

/** Two tabs whose mark takes 300 ms, and a page long enough to leave them. */
const PAGE = `
  <style>
    @keyframes rising-tabs-progress { from { opacity: 0 } }
    [data-cycle] [data-selected]::after {
      content: "";
      animation: rising-tabs-progress 300ms linear both paused;
    }
    [data-cycle="running"] [data-selected]::after {
      animation-play-state: running;
    }
  </style>
  <div data-slot="tabs">
    <div data-slot="tabs-list">
      <button data-slot="tabs-tab" data-selected>One</button>
      <button data-slot="tabs-tab">Two</button>
    </div>
  </div>
  <div style="height: 3000px"></div>`;

let script: string;
let browser: Browser;

beforeAll(async () => {
  const out = await build({
    configFile: false,
    logLevel: "silent",
    build: {
      write: false,
      lib: { entry: ENTRY, formats: ["iife"], name: "kit" },
    },
  });
  const [result] = Array.isArray(out) ? out : [out];
  if (!("output" in result)) throw new Error("no output");
  script = result.output[0].code;
  browser = await chromium.launch();
});
afterAll(() => browser?.close());

/** Starts the rotation with `options`, a JS expression, and logs each tab. */
async function open(options: string): Promise<Page> {
  const page = await browser.newPage();
  await page.setContent(`${PAGE}<script>${script}</script>`);
  await page.evaluate(`
    window.seen = [];
    const root = document.querySelector('[data-slot="tabs"]');
    const tabs = [...root.querySelectorAll("button")];
    for (const tab of tabs)
      tab.addEventListener("click", () => {
        for (const other of tabs)
          other.toggleAttribute("data-selected", other === tab);
        seen.push(tab.textContent);
      });
    window.stop = kit.cycleTabs(root, ${options});
  `);
  return page;
}

const cycle = (page: Page) =>
  page.evaluate(
    () =>
      document.querySelector<HTMLElement>("[data-slot=tabs]")!.dataset.cycle,
  );

const seen = (page: Page) => page.evaluate<string[]>("seen");

describe("cycleTabs", () => {
  it("stops for good once the reader picks a tab", async () => {
    const page = await open("{}");
    await expect.poll(() => seen(page)).toEqual(["Two"]);

    await page.click("button >> nth=0");
    await page.mouse.move(400, 400);
    expect(await cycle(page)).toBeUndefined();
    await page.close();
  });

  it("goes on from the picked tab with resume, once the pointer leaves", async () => {
    const page = await open("{ resume: true }");
    await page.click("button >> nth=1");
    expect(await cycle(page)).toBe("paused");

    await page.mouse.move(400, 400);
    await expect.poll(() => seen(page)).toContain("One");
    await page.close();
  });

  it("holds for keyboard focus with resume", async () => {
    const page = await open("{ resume: true }");
    await expect.poll(() => cycle(page)).toBe("running");

    await page.keyboard.press("Tab");
    expect(await cycle(page)).toBe("paused");

    await page.evaluate(() => (document.activeElement as HTMLElement).blur());
    expect(await cycle(page)).toBe("running");
    await page.close();
  });
});
