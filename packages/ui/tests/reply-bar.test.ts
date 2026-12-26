import { fileURLToPath } from "node:url";

import { chromium, type Browser, type Page } from "playwright";
import { build } from "vite";
import { afterAll, beforeAll, expect, it } from "vitest";

const PAGE = `
  <span id="root">
    <span data-slot="reply-bar-bar">
      <button data-slot="reply-bar-opener" aria-expanded="false">Reply</button>
      <span data-slot="reply-bar-tools"><button>Like</button></span>
      <form data-slot="reply-bar-form" inert>
        <input data-slot="reply-bar-input" aria-label="Reply">
        <button data-slot="reply-bar-send">Send</button>
      </form>
    </span>
    <span data-slot="reply-bar-end"><button>New</button></span>
    <span data-slot="reply-bar-status" role="status"></span>
  </span>
  <button id="other">Other</button>`;

const OPENER = "[data-slot=reply-bar-opener]";
const INPUT = "[data-slot=reply-bar-input]";

let script: string;
let browser: Browser;

beforeAll(async () => {
  const out = await build({
    configFile: false,
    logLevel: "silent",
    build: {
      write: false,
      lib: {
        entry: fileURLToPath(new URL("../src/reply-bar.ts", import.meta.url)),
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

/** A page whose test settles each send by hand. */
async function start(): Promise<Page> {
  const page = await browser.newPage();
  await page.setContent(PAGE);
  await page.addScriptTag({ content: script });
  await page.evaluate(() => {
    const test = { sent: [] as string[], errors: [] as string[] };
    const action = (text: string) =>
      new Promise((resolve, reject) => {
        test.sent.push(text);
        Object.assign(test, { resolve, reject });
      });
    const end = (window as any).kit.replyBar(
      document.getElementById("root"),
      () => ({
        action,
        onError: (error: Error) => test.errors.push(error.message),
        busyLabel: "Sending",
        doneLabel: "Sent",
        failedLabel: "Not sent",
      }),
    );
    Object.assign(window, { test: Object.assign(test, { end }) });
  });
  return page;
}

const state = (page: Page) =>
  page.evaluate(() => document.getElementById("root")!.dataset.state ?? "rest");
const sent = (page: Page) => page.evaluate(() => (window as any).test.sent);
const heard = (page: Page) => page.textContent("[role=status]");
const focused = (page: Page) =>
  page.evaluate(() => {
    const el = document.activeElement as HTMLElement;
    return el.dataset.slot ?? el.tagName;
  });
/** Which parts a pointer, a keyboard and a screen reader cannot reach. */
const shut = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("[inert]")].map(
      (el) => el.dataset.slot,
    ),
  );

it("opens into the field, and back, with only one side in reach", async () => {
  const page = await start();
  await page.click(OPENER);
  expect([await state(page), await focused(page)]).toEqual([
    "open",
    "reply-bar-input",
  ]);
  expect(await shut(page)).toEqual(["reply-bar-tools", "reply-bar-end"]);
  expect(await page.getAttribute(OPENER, "aria-expanded")).toBe("true");

  await page.keyboard.press("Escape");
  expect([await state(page), await focused(page)]).toEqual([
    "rest",
    "reply-bar-opener",
  ]);
  expect(await shut(page)).toEqual(["reply-bar-form"]);
  expect(await page.getAttribute(OPENER, "aria-expanded")).toBe("false");
});

it("sends the text once, then clears the field and closes", async () => {
  const page = await start();
  await page.click(OPENER);
  await page.keyboard.press("Enter");
  expect(await sent(page), "nothing to send").toEqual([]);

  await page.fill(INPUT, "  On my way ");
  await page.keyboard.press("Enter");
  await page.keyboard.press("Enter");
  await page.keyboard.press("Escape");
  expect(await sent(page)).toEqual(["On my way"]);
  expect([await state(page), await heard(page)]).toEqual(["busy", "Sending"]);

  await page.evaluate(() => (window as any).test.resolve());
  await expect.poll(() => state(page)).toBe("rest");
  expect([await heard(page), await focused(page)]).toEqual([
    "Sent",
    "reply-bar-opener",
  ]);
  expect(await page.inputValue(INPUT)).toBe("");
});

it("keeps the text when it fails, to send again", async () => {
  const page = await start();
  await page.click(OPENER);
  await page.fill(INPUT, "On my way");
  await page.keyboard.press("Enter");
  await page.evaluate(() => (window as any).test.reject(new Error("offline")));
  await expect.poll(() => state(page)).toBe("open");
  expect(await heard(page)).toBe("Not sent");
  expect(await page.evaluate(() => (window as any).test.errors)).toEqual([
    "offline",
  ]);

  await page.keyboard.press("Enter");
  expect(await sent(page)).toEqual(["On my way", "On my way"]);
});

it("closes an empty field that is left, and keeps one with text", async () => {
  const page = await start();
  await page.click(OPENER);
  await page.click("#other");
  expect([await state(page), await focused(page)]).toEqual(["rest", "BUTTON"]);

  await page.click(OPENER);
  await page.fill(INPUT, "Half a");
  await page.click("#other");
  expect(await state(page)).toBe("open");
  await page.click(OPENER);
  expect(await state(page)).toBe("rest");
  await page.click(OPENER);
  expect(await page.inputValue(INPUT)).toBe("Half a");
});

it("teardown leaves the bar at rest, and a send that ends later changes nothing", async () => {
  const page = await start();
  await page.click(OPENER);
  await page.fill(INPUT, "On my way");
  await page.keyboard.press("Enter");
  await page.evaluate(() => {
    const { test } = window as any;
    test.end();
    test.resolve();
  });
  expect([await state(page), await heard(page)]).toEqual(["rest", "Sending"]);
  await page.click(OPENER);
  expect(await state(page)).toBe("rest");
});
