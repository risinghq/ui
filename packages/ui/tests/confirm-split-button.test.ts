import { fileURLToPath } from "node:url";

import { chromium, type Browser, type Page } from "playwright";
import { build } from "vite";
import { afterAll, beforeAll, expect, it } from "vitest";

const PAGE = `
  <span id="root" style="display:inline-flex;gap:8px">
    <svg><path data-slot="confirm-split-button-shell" /></svg>
    <span data-slot="confirm-split-button-face"></span>
    <button data-slot="confirm-split-button-go" inert>Confirm</button>
    <button data-slot="confirm-split-button-cancel" inert>Cancel</button>
    <button data-slot="confirm-split-button-trigger">Delete</button>
    <span data-slot="confirm-split-button-status" role="status"></span>
  </span>
  <button id="other">Other</button>`;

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
          new URL("../src/confirm-split-button.ts", import.meta.url),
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
    const test = { runs: 0, dropped: 0, errors: [] as string[] };
    const action = () =>
      new Promise((resolve, reject) => {
        test.runs++;
        Object.assign(test, { resolve, reject });
      });
    (window as any).kit.confirmSplitButton(
      document.getElementById("root"),
      () => ({
        action,
        onError: (error: Error) => test.errors.push(error.message),
        onCancel: () => test.dropped++,
        busyLabel: "Deleting",
        doneLabel: "Deleted",
        failedLabel: "Not deleted",
      }),
    );
    Object.assign(window, { test });
  });
  return page;
}

/** Clicks a part `at` a set time, so that no test waits for a clock. */
const click = (page: Page, part: "trigger" | "go" | "cancel", at: number) =>
  page.evaluate(
    ([slot, time]) => {
      const event = new MouseEvent("click", { bubbles: true, detail: 1 });
      Object.defineProperty(event, "timeStamp", { value: time });
      document
        .querySelector(`[data-slot="confirm-split-button-${slot}"]`)!
        .dispatchEvent(event);
    },
    [part, at] as const,
  );

const seen = (page: Page) =>
  page.evaluate(() => ({
    state: document.getElementById("root")!.dataset.state ?? "rest",
    says: document.querySelector("[role=status]")!.textContent,
    focus: (document.activeElement as HTMLElement).dataset.slot
      ?.split("-")
      .at(-1),
    ...(({ runs, dropped, errors }) => ({ runs, dropped, errors }))(
      (window as any).test,
    ),
  }));

it("ignores the second press of a double click on either half", async () => {
  const page = await start();
  await click(page, "trigger", 1000);
  await click(page, "go", 1200);
  await click(page, "cancel", 1300);
  expect(await seen(page)).toMatchObject({
    state: "open",
    runs: 0,
    dropped: 0,
  });
  await page.close();
});

it("runs the work once, waits for it, and gives the focus back", async () => {
  const page = await start();
  await click(page, "trigger", 1000);
  expect(await seen(page)).toMatchObject({ focus: "cancel" });

  await click(page, "go", 2000);
  await click(page, "go", 2100);
  expect(await seen(page)).toMatchObject({
    state: "busy",
    says: "Deleting",
    runs: 1,
  });

  await page.evaluate(() => (window as any).test.resolve());
  expect(await seen(page)).toMatchObject({
    state: "rest",
    says: "Deleted",
    focus: "trigger",
  });
  await page.close();
});

it("keeps the two halves when the work fails", async () => {
  const page = await start();
  await click(page, "trigger", 1000);
  await click(page, "go", 2000);
  await page.evaluate(() => (window as any).test.reject(new Error("offline")));
  expect(await seen(page)).toMatchObject({
    state: "open",
    says: "Not deleted",
    errors: ["offline"],
  });
  await page.close();
});

it.each([
  ["Escape", (page: Page) => page.keyboard.press("Escape")],
  ["a press outside", (page: Page) => page.click("#other")],
  ["leaving", (page: Page) => page.focus("#other")],
])("is dropped by %s", async (_way, drop) => {
  const page = await start();
  await click(page, "trigger", 1000);
  await drop(page);
  expect(await seen(page)).toMatchObject({
    state: "rest",
    dropped: 1,
    runs: 0,
  });
  await page.close();
});

it("draws the outline anew where nothing moves", async () => {
  const page = await start();
  const outline = () =>
    page.locator("[data-slot$=shell]").first().getAttribute("d");
  await page.addStyleTag({
    content:
      "#root[data-state] { --rising-split-far: 1; --rising-split-near: 1; }",
  });
  const rest = await outline();
  await click(page, "trigger", 1000);
  await expect.poll(outline).not.toBe(rest);
  await page.close();
});
