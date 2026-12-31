import { fileURLToPath } from "node:url";

import { chromium, type Browser, type Page } from "playwright";
import { build } from "vite";
import { afterAll, beforeAll, expect, it } from "vitest";

const PAGE = `
  <span id="root" style="--progress-cancel-button-hold: 20ms">
    <span data-slot="progress-cancel-button-room">
      <span data-label="label">Update</span>
      <span data-label="busy">Updating</span>
      <span data-label="done">Updated</span>
    </span>
    <svg><path data-slot="progress-cancel-button-shell" /></svg>
    <span data-slot="progress-cancel-button-face">
      <span data-slot="progress-cancel-button-meter" aria-hidden="true"></span>
      <span data-slot="letters"></span>
    </span>
    <button data-slot="progress-cancel-button-control">Update</button>
    <button data-slot="progress-cancel-button-cancel" inert>Cancel</button>
    <span data-slot="progress-cancel-button-status" role="status"></span>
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
          new URL("../src/progress-cancel-button.ts", import.meta.url),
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
    const test = { runs: 0, aborted: 0, cancelled: 0, errors: 0 };
    (window as any).kit.progressCancelButton(
      document.getElementById("root"),
      () => ({
        action: (report: unknown, signal: AbortSignal) =>
          new Promise((resolve, reject) => {
            test.runs++;
            signal.addEventListener("abort", () => test.aborted++);
            Object.assign(test, { report, resolve, reject });
          }),
        onCancel: () => test.cancelled++,
        onError: () => test.errors++,
        busyLabel: "Updating",
        doneLabel: "Updated",
        cancelledLabel: "Cancelled",
        failedLabel: "Failed",
      }),
    );
    Object.assign(window, { test });
  });
  return page;
}

const seen = (page: Page) =>
  page.evaluate(() => {
    const cancel = document.querySelector<HTMLElement>(
      "[data-slot$=button-cancel]",
    )!;
    const { runs, aborted, cancelled, errors } = (window as any).test;
    return {
      state: document.getElementById("root")!.dataset.state ?? "rest",
      says: document.querySelector("[role=status]")!.textContent,
      canCancel: !cancel.inert,
      focus: (document.activeElement as HTMLElement).dataset.slot,
      runs,
      aborted,
      cancelled,
      errors,
    };
  });

it("stops the work, comes back at once and keeps the focus", async () => {
  const page = await start();
  await page.focus("[data-slot$=control]");
  await page.keyboard.press("Enter");
  expect(await seen(page)).toMatchObject({
    state: "busy",
    canCancel: true,
    runs: 1,
  });

  await page.focus("[data-slot$=button-cancel]");
  await page.keyboard.press("Enter");
  expect(await seen(page)).toMatchObject({
    state: "rest",
    says: "Cancelled",
    canCancel: false,
    focus: "progress-cancel-button-control",
    aborted: 1,
    cancelled: 1,
  });
  await page.close();
});

it("ignores what stopped work does later, while new work runs", async () => {
  const page = await start();
  await page.click("[data-slot$=control]");
  await page.evaluate(() =>
    Object.assign(window, { old: { ...(window as any).test } }),
  );
  await page.click("[data-slot$=button-cancel]", { force: true });
  await page.click("[data-slot$=control]");

  await page.evaluate(() => {
    (window as any).old.report(90);
    (window as any).old.reject(new Error("aborted"));
  });
  expect(await seen(page)).toMatchObject({ state: "busy", runs: 2, errors: 0 });
  expect(
    await page.evaluate(() =>
      document.getElementById("root")!.style.getPropertyValue("--value"),
    ),
  ).toBe("0");
  await page.close();
});

it("shows its new words when they change at rest", async () => {
  const page = await start();
  await page.evaluate(() => {
    document.querySelector("[data-label=label]")!.textContent = "Actualizar";
  });
  await expect
    .poll(() => page.locator("[data-slot=letters]").textContent())
    .toContain("Actualizar");
  await page.close();
});

it("cannot be cancelled once it is done", async () => {
  const page = await start();
  await page.click("[data-slot$=control]");
  await page.evaluate(() => (window as any).test.resolve());
  await page.waitForFunction(
    () => document.querySelector("[role=status]")!.textContent === "Updated",
  );
  expect(await seen(page)).toMatchObject({ canCancel: false, cancelled: 0 });
  await page.close();
});
