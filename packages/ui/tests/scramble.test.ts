import { fileURLToPath } from "node:url";

import { chromium } from "playwright";
import { build } from "vite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const ENTRY = fileURLToPath(new URL("../src/scramble.ts", import.meta.url));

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

const TEXT = "Triage the new issues";

let script: string;
let browser: Awaited<ReturnType<typeof chromium.launch>>;

beforeAll(async () => {
  script = await bundle();
  browser = await chromium.launch();
});
afterAll(() => browser?.close());

async function open(motion: "reduce" | "no-preference") {
  const page = await browser.newPage();
  await page.emulateMedia({ reducedMotion: motion });
  await page.setContent(`<p id="caption">Old</p><script>${script}</script>`);
  await page.evaluate(`
    window.frames = [];
    const caption = document.getElementById("caption");
    new MutationObserver(() => frames.push(caption.textContent))
      .observe(caption, { childList: true, characterData: true, subtree: true });
    kit.scramble(caption, ${JSON.stringify(TEXT)}, { duration: 300 });
  `);
  return page;
}

describe("scramble", () => {
  it("resolves left to right and keeps the spaces", async () => {
    const page = await open("no-preference");
    await expect.poll(() => page.evaluate("frames.at(-1)")).toBe(TEXT);
    const frames: string[] = await page.evaluate("frames");
    const between = frames.slice(0, -1);
    expect(between.length).toBeGreaterThan(2);
    for (const frame of between) {
      expect(frame).toHaveLength(TEXT.length);
      expect([...frame].map((c) => c === " ")).toEqual(
        [...TEXT].map((c) => c === " "),
      );
    }
    await page.close();
  });

  it("writes the text at once with motion off", async () => {
    const page = await open("reduce");
    expect(await page.locator("#caption").textContent()).toBe(TEXT);
    await page.close();
  });
});
