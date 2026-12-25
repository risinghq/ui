import { fileURLToPath } from "node:url";

import { chromium, type Browser, type Page } from "playwright";
import { build } from "vite";
import { afterAll, beforeAll, expect, it } from "vitest";

const PAGE = `
  <span id="root" style="--confirm-button-hold: 20ms">
    <span data-slot="confirm-button-shape">
      <button data-slot="confirm-button-trigger">Buy</button>
      <span data-slot="confirm-button-panel" role="group" tabindex="-1" inert>
        <span data-slot="confirm-button-choice">
          <select aria-label="Pay with"><option>Work</option><option>Home</option></select>
        </span>
        <button data-slot="confirm-button-go">Pay</button>
      </span>
      <span data-slot="confirm-button-done">Paid</span>
    </span>
    <span data-slot="confirm-button-status" role="status"></span>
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
          new URL("../src/confirm-button.ts", import.meta.url),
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
    const action = () =>
      new Promise((resolve, reject) => {
        test.runs++;
        Object.assign(test, { resolve, reject });
      });
    const end = (window as any).kit.confirmButton(
      document.getElementById("root"),
      () => ({
        action,
        onError: (error: Error) => test.errors.push(error.message),
        busyLabel: "Paying",
        doneLabel: "Paid",
        failedLabel: "Not paid",
      }),
    );
    Object.assign(window, { test: Object.assign(test, { end }) });
  });
  return page;
}

/** Clicks a part `at` a set time, so that no test waits for a clock. */
const click = (page: Page, part: "trigger" | "go", at: number) =>
  page.evaluate(
    ([slot, time]) => {
      const event = new MouseEvent("click", { bubbles: true, detail: 1 });
      Object.defineProperty(event, "timeStamp", { value: time });
      document
        .querySelector(`[data-slot="confirm-button-${slot}"]`)!
        .dispatchEvent(event);
    },
    [part, at] as const,
  );

const state = (page: Page) =>
  page.evaluate(() => document.getElementById("root")!.dataset.state ?? "rest");
const runs = (page: Page) => page.evaluate(() => (window as any).test.runs);
const heard = (page: Page) => page.textContent("[role=status]");
const focused = (page: Page) =>
  page.evaluate(() => {
    const el = document.activeElement as HTMLElement;
    return el.dataset.slot ?? el.tagName;
  });

it("asks, works once, says it is done and comes back", async () => {
  const page = await start();
  await click(page, "trigger", 0);
  expect([await state(page), await runs(page)]).toEqual(["open", 0]);

  await click(page, "go", 1000);
  await click(page, "go", 2000);
  expect(await runs(page)).toBe(1);
  expect([await state(page), await heard(page)]).toEqual(["busy", "Paying"]);
  expect(
    await page
      .locator("[data-slot=confirm-button-choice]")
      .getAttribute("inert"),
    "the choice is fixed while it works",
  ).toBe("");

  await page.evaluate(() => (window as any).test.resolve());
  await expect.poll(() => heard(page)).toBe("Paid");
  await expect.poll(() => state(page)).toBe("rest");
  expect(await focused(page)).toBe("confirm-button-trigger");

  await click(page, "trigger", 9000);
  await click(page, "go", 9900);
  expect(await runs(page), "it works again").toBe(2);
});

it("does not take the second press of a double click as a yes", async () => {
  const page = await start();
  await click(page, "trigger", 1000);
  await click(page, "go", 1200);
  expect([await state(page), await runs(page)]).toEqual(["open", 0]);
});

it("moves a keyboard to the choice, and Escape back to the button", async () => {
  const page = await start();
  await page.focus("[data-slot=confirm-button-trigger]");
  await page.keyboard.press("Enter");
  expect(await focused(page)).toBe("SELECT");
  await page.keyboard.press("Escape");
  expect([await state(page), await focused(page)]).toEqual([
    "rest",
    "confirm-button-trigger",
  ]);
});

it("closes on a press or a focus outside, and leaves that focus alone", async () => {
  const page = await start();
  await click(page, "trigger", 0);
  await page.click("#other");
  expect([await state(page), await focused(page)]).toEqual(["rest", "BUTTON"]);

  await click(page, "trigger", 0);
  await page.focus("#other");
  expect([await state(page), await focused(page)]).toEqual(["rest", "BUTTON"]);
});

it("gives the choice back when the work fails, with the error", async () => {
  const page = await start();
  await click(page, "trigger", 0);
  await click(page, "go", 1000);
  await page.evaluate(() => (window as any).test.reject(new Error("declined")));
  await expect.poll(() => state(page)).toBe("open");
  expect(await heard(page)).toBe("Not paid");
  expect(await page.evaluate(() => (window as any).test.errors)).toEqual([
    "declined",
  ]);

  await click(page, "go", 2000);
  expect(await runs(page), "it can be tried again").toBe(2);
});

it("teardown leaves a plain button, and work that ends later changes nothing", async () => {
  const page = await start();
  await click(page, "trigger", 0);
  await click(page, "go", 1000);
  await page.evaluate(() => {
    const { test } = window as any;
    test.end();
    test.resolve();
  });
  expect(await state(page)).toBe("rest");
  await click(page, "trigger", 5000);
  expect([await state(page), await heard(page)]).toEqual(["rest", "Paying"]);
});
