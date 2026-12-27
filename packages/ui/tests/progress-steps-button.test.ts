import { fileURLToPath } from "node:url";

import { chromium, type Browser, type Page } from "playwright";
import { build } from "vite";
import { afterAll, beforeAll, expect, it } from "vitest";

import { sharedEnds, splitLetters } from "../src/letters.ts";

const PAGE = `
  <span id="root" style="--progress-steps-button-hold: 20ms">
    <button data-slot="progress-steps-button-control">
      <span data-slot="progress-steps-button-size">Update</span>
      <span data-slot="progress-steps-button-size">Install</span>
    </button>
    <span data-slot="progress-steps-button-meter" aria-hidden="true">
      <span data-slot="letters"></span>
    </span>
    <span data-slot="progress-steps-button-status" role="status"></span>
  </span>`;

let script: string;
let browser: Browser;

beforeAll(async () => {
  const out = await build({
    configFile: false,
    logLevel: "silent",
    build: {
      write: false,
      lib: {
        entry: fileURLToPath(
          new URL("../src/progress-steps-button.ts", import.meta.url),
        ),
        formats: ["iife"],
        name: "kit",
      },
    },
  });
  const [result] = Array.isArray(out) ? out : [out];
  if (!("output" in result)) throw new Error("no output");
  script = result.output[0].code;
  browser = await chromium.launch();
});

afterAll(() => browser?.close());

/** A page whose test settles each step by hand. */
async function start(): Promise<Page> {
  const page = await browser.newPage();
  await page.setContent(PAGE);
  await page.addScriptTag({ content: script });
  await page.evaluate(() => {
    const test = { ran: [] as string[], errors: [] as string[] };
    const step = (label: string, busyLabel: string, show: string) => ({
      label,
      busyLabel,
      show,
      action: (report: (percent: number) => void) =>
        new Promise((resolve, reject) => {
          test.ran.push(label);
          Object.assign(test, { report, resolve, reject });
        }),
    });
    const steps = [
      step("Update", "Updating", "percent"),
      step("Install", "Installing", "ring"),
    ];
    (window as any).kit.progressStepsButton(
      document.getElementById("root"),
      () => ({
        steps,
        failedLabel: "Failed",
        onError: (error: Error) => test.errors.push(error.message),
      }),
    );
    Object.assign(window, { test });
  });
  await page.getByRole("button", { name: "Update" }).waitFor();
  return page;
}

const shown = (page: Page) => page.textContent("[data-slot=letters]");

const settle = (page: Page) =>
  page.evaluate(() => (window as any).test.resolve());

it("runs one step for each press and comes back to the first", async () => {
  const page = await start();
  await page.click("button");
  await page.evaluate(() => (window as any).test.report(100));
  // It has not ended yet.
  await expect.poll(() => shown(page)).toBe("99%");

  await settle(page);
  await page.getByRole("button", { name: "Install" }).waitFor();
  await expect.poll(() => shown(page)).toBe("Install");

  await page.keyboard.press("Enter");
  await page.evaluate(() => (window as any).test.report(40));
  const ring = page.getByRole("progressbar", { name: "Installing" });
  expect(await ring.getAttribute("aria-valuenow")).toBe("40");
  expect(await shown(page), "a ring shows no number").toBe("Install");

  await settle(page);
  await page.getByRole("button", { name: "Update" }).waitFor();
  expect(await page.evaluate(() => (window as any).test.ran)).toEqual([
    "Update",
    "Install",
  ]);
});

it("stays at a step that fails", async () => {
  const page = await start();
  await page.click("button");
  await page.evaluate(() => (window as any).test.reject(new Error("offline")));

  await expect.poll(() => page.textContent("[role=status]")).toBe("Failed");
  await expect.poll(() => shown(page)).toBe("Update");
  expect(await page.getByRole("button", { name: "Update" }).count()).toBe(1);
  expect(await page.evaluate(() => (window as any).test.errors)).toEqual([
    "offline",
  ]);
});

it("keeps what two texts share at both ends, and joined scripts whole", () => {
  const between = (before: string, after: string) =>
    sharedEnds(splitLetters(before), splitLetters(after));

  expect(between("8%", "24%")).toEqual({ start: 0, end: 1 });
  expect(between("Focus", "Focused")).toEqual({ start: 5, end: 0 });
  expect(between("aa", "aaa"), "no letter counts twice").toEqual({
    start: 2,
    end: 0,
  });
  expect(splitLetters("تحديث")).toHaveLength(1);
});
