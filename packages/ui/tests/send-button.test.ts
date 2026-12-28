import { fileURLToPath } from "node:url";

import { chromium, type Browser, type Page } from "playwright";
import { build } from "vite";
import { afterAll, beforeAll, expect, it } from "vitest";

const PAGE = `
  <span id="root">
    <button data-slot="send-button-control">
      <span data-slot="send-button-label">Send</span>
      <span data-slot="letters"></span>
    </button>
    <span data-slot="send-button-status" role="status"></span>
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
        entry: fileURLToPath(new URL("../src/send-button.ts", import.meta.url)),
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

/** A page whose clock the test moves, and which settles each send by hand. */
async function start(): Promise<Page> {
  const page = await browser.newPage();
  await page.clock.install({ time: 0 });
  await page.clock.pauseAt(1000);
  await page.setContent(PAGE);
  await page.addScriptTag({ content: script });
  await page.evaluate(() => {
    const test = { sent: 0, undone: 0, errors: [] as string[] };
    const end = (window as any).kit.sendButton(
      document.getElementById("root"),
      () => ({
        label: "Send",
        undoLabel: "Undo",
        delay: 3,
        onSend: () =>
          new Promise((resolve, reject) => {
            test.sent++;
            Object.assign(test, { resolve, reject });
          }),
        onUndo: () => test.undone++,
        onError: (error: Error) => test.errors.push(error.message),
        busyLabel: "Sending",
        undoneLabel: "Not sent",
        doneLabel: "Sent",
        failedLabel: "Failed",
      }),
    );
    Object.assign(window, { test: Object.assign(test, { end }) });
  });
  return page;
}

/** Presses the button at a set time, so that no test waits for a clock. */
const press = (page: Page, at: number) =>
  page.evaluate((time) => {
    const event = new MouseEvent("click", { bubbles: true, detail: 1 });
    Object.defineProperty(event, "timeStamp", { value: time });
    document.querySelector("button")!.dispatchEvent(event);
  }, at);

const seen = (page: Page) =>
  page.evaluate(() => ({
    state: document.getElementById("root")!.dataset.state ?? "rest",
    says: document.querySelector("[role=status]")!.textContent,
    name: document.querySelector("button")!.getAttribute("aria-label"),
    ...(({ sent, undone, errors }) => ({ sent, undone, errors }))(
      (window as any).test,
    ),
  }));

it("sends once, and only when the wait is over", async () => {
  const page = await start();
  await press(page, 1000);
  await page.clock.runFor(2900);
  expect(await seen(page)).toMatchObject({
    state: "waiting",
    name: "Undo",
    sent: 0,
  });

  await page.clock.runFor(200);
  await press(page, 5000);
  expect(await seen(page)).toMatchObject({
    state: "sending",
    name: null,
    sent: 1,
  });

  await page.evaluate(() => (window as any).test.resolve());
  expect(await seen(page)).toMatchObject({
    state: "sent",
    says: "Sent",
    sent: 1,
  });
  await page.close();
});

it("sends nothing once it is taken back, or taken away", async () => {
  const page = await start();
  await press(page, 1000);
  await press(page, 1600);
  expect(await seen(page)).toMatchObject({
    state: "rest",
    says: "Not sent",
    undone: 1,
  });

  await press(page, 3000);
  await page.evaluate(() => (window as any).test.end());
  await page.clock.runFor(9000);
  expect(await seen(page)).toMatchObject({ sent: 0, undone: 1 });
  await page.close();
});

it("ignores the second press of a double click", async () => {
  const page = await start();
  await press(page, 1000);
  await press(page, 1200);
  expect(await seen(page)).toMatchObject({ state: "waiting", undone: 0 });
  await page.close();
});

it("comes back when sending fails, and hands over the error", async () => {
  const page = await start();
  await press(page, 1000);
  await page.clock.runFor(3100);
  await page.evaluate(() => (window as any).test.reject(new Error("offline")));
  expect(await seen(page)).toMatchObject({
    state: "rest",
    says: "Failed",
    errors: ["offline"],
  });
  await page.close();
});
