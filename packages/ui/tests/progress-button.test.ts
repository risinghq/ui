import { fileURLToPath } from "node:url";

import { chromium, type Browser, type Page } from "playwright";
import { build } from "vite";
import { afterAll, beforeAll, expect, it } from "vitest";

import { labelParts } from "../src/progress-button.ts";

const PAGE = `
  <span id="root" style="--progress-button-hold: 20ms">
    <button data-slot="progress-button-control">Update</button>
    <span data-slot="progress-button-shape" aria-hidden="true">
      <span data-slot="progress-button-fill"></span>
      <span data-slot="progress-button-disc"></span>
    </span>
    <span data-slot="progress-button-value"></span>
    <span data-slot="progress-button-status" role="status"></span>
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
          new URL("../src/progress-button.ts", import.meta.url),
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

/** A page whose test settles each run of the work by hand. */
async function start(): Promise<Page> {
  const page = await browser.newPage();
  await page.setContent(PAGE);
  await page.addScriptTag({ content: script });
  await page.evaluate(() => {
    const test = { runs: 0, errors: [] as string[] };
    const action = (report: (percent: number) => void) =>
      new Promise((resolve, reject) => {
        test.runs++;
        Object.assign(test, { report, resolve, reject });
      });
    const end = (window as any).kit.progressButton(
      document.getElementById("root"),
      () => ({
        action,
        onError: (error: Error) => test.errors.push(error.message),
        busyLabel: "Updating",
        doneLabel: "Updated",
        failedLabel: "Not updated",
      }),
    );
    Object.assign(window, { test: Object.assign(test, { end }) });
  });
  return page;
}

const state = (page: Page) =>
  page.evaluate(() => document.getElementById("root")!.dataset.state ?? "rest");

const heard = (page: Page) => page.textContent("[role=status]");

it("is busy until the work ends, and does not start it twice", async () => {
  const page = await start();
  await page.focus("button");
  await page.keyboard.press("Enter");
  await page.keyboard.press("Enter");
  expect(await page.evaluate(() => (window as any).test.runs)).toBe(1);
  expect([await state(page), await heard(page)]).toEqual(["busy", "Updating"]);

  await page.evaluate(() => (window as any).test.report(42.6));
  const bar = page.getByRole("progressbar", { name: "Updating" });
  expect(await bar.getAttribute("aria-valuenow")).toBe("43");
  await expect
    .poll(() => page.textContent("[data-slot=progress-button-value]"))
    .toBe("42%");

  await page.evaluate(() => (window as any).test.resolve());
  await expect.poll(() => heard(page)).toBe("Updated");
  await expect.poll(() => state(page)).toBe("rest");
  expect(await bar.count(), "no progress is left to read").toBe(0);
  expect(await page.evaluate(() => document.activeElement?.tagName)).toBe(
    "BUTTON",
  );

  await page.keyboard.press("Enter");
  expect(await page.evaluate(() => (window as any).test.runs)).toBe(2);
});

it("stops at 99 until the work ends", async () => {
  const page = await start();
  await page.click("button");
  await page.evaluate(() => (window as any).test.report(100));
  await expect
    .poll(() => page.textContent("[data-slot=progress-button-value]"))
    .toBe("99%");
  expect(await state(page)).toBe("busy");
});

it("goes back when the work fails, and hands over the error", async () => {
  const page = await start();
  await page.click("button");
  await page.evaluate(() => (window as any).test.reject(new Error("offline")));
  await expect.poll(() => state(page)).toBe("rest");
  expect(await heard(page)).toBe("Not updated");
  expect(await page.evaluate(() => (window as any).test.errors)).toEqual([
    "offline",
  ]);
  expect(await page.getAttribute("button", "aria-disabled")).toBeNull();
});

it("teardown leaves a plain button, and work that ends later changes nothing", async () => {
  const page = await start();
  await page.click("button");
  await page.evaluate(async () => {
    const { test } = window as any;
    test.end();
    test.report(50);
    test.resolve();
  });
  expect(await state(page)).toBe("rest");
  await page.click("button");
  expect(await page.evaluate(() => (window as any).test.runs)).toBe(1);
});

it("keeps the letters two labels share", () => {
  const cases = [
    ["Update", "Updating", "Updat", "e", "ing"],
    ["Download", "Downloading", "Download", "", "ing"],
    ["Pay", "Sending", "", "Pay", "Sending"],
  ] as const;
  for (const [label, busy, stem, from, to] of cases) {
    const parts = labelParts(label, busy);
    expect([parts.stem, parts.from, parts.to.join("")]).toEqual([
      stem,
      from,
      to,
    ]);
  }
});

it("does not cut a script whose letters join", () => {
  expect(labelParts("تحديث", "تحديثات")).toEqual({
    stem: "",
    from: "تحديث",
    to: ["تحديثات"],
  });
});
