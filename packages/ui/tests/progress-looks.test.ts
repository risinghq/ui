import { fileURLToPath } from "node:url";

import { chromium, type Browser } from "playwright";
import { build } from "vite";
import { afterAll, beforeAll, expect, it } from "vitest";

const LOOKS = [
  {
    file: "progress-icon-button",
    start: "progressIconButton",
    inside: `<svg data-slot="progress-icon-button-ring" aria-hidden="true"></svg>
      <button data-slot="progress-icon-button-control" aria-label="Save">
        <span data-slot="progress-icon-button-disc"></span>
      </button>`,
  },
  {
    file: "progress-slide-button",
    start: "progressSlideButton",
    inside: `<button data-slot="progress-slide-button-control">Save</button>
      <span data-slot="progress-slide-button-bar" aria-hidden="true"></span>`,
  },
];

let browser: Browser;

beforeAll(async () => {
  browser = await chromium.launch();
});

afterAll(() => browser?.close());

async function bundle(file: string): Promise<string> {
  const out = await build({
    configFile: false,
    logLevel: "silent",
    build: {
      write: false,
      lib: {
        entry: fileURLToPath(new URL(`../src/${file}.ts`, import.meta.url)),
        formats: ["iife"],
        name: "kit",
      },
    },
  });
  const [result] = Array.isArray(out) ? out : [out];
  if (!("output" in result)) throw new Error("no output");
  return result.output[0].code;
}

it.each(LOOKS)(
  "$file reads as a progress bar while it works, then as a plain button",
  async ({ file, start, inside }) => {
    const page = await browser.newPage();
    await page.setContent(`<span id="root" style="--${file}-hold: 20ms">
      ${inside}<span data-slot="${file}-status" role="status"></span></span>`);
    await page.addScriptTag({ content: await bundle(file) });
    await page.evaluate((name) => {
      const action = (report: (percent: number) => void) =>
        new Promise((resolve) => Object.assign(window, { report, resolve }));
      (window as any).kit[name](document.getElementById("root"), () => ({
        action,
        busyLabel: "Saving",
        doneLabel: "Saved",
        failedLabel: "Not saved",
      }));
    }, start);

    await page.click("button");
    await page.evaluate(() => (window as any).report(30));
    const meter = page.getByRole("progressbar", { name: "Saving" });
    expect(await meter.getAttribute("aria-valuenow")).toBe("30");

    await page.evaluate(() => (window as any).resolve());
    await expect.poll(() => page.textContent("[role=status]")).toBe("Saved");
    await expect
      .poll(() => page.getAttribute("#root", "data-state"))
      .toBeNull();
    expect(await meter.count()).toBe(0);
    expect(await page.getByRole("button", { name: "Save" }).count()).toBe(1);
  },
);
