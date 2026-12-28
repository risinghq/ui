import type { Page } from "playwright";
import { expect, it } from "vitest";

import { clickAt, partPages } from "./part-page.ts";

const row = (of: string, buttons: string) =>
  `<span data-slot="split-actions-row" data-of="${of}">${buttons}</span>`;

const start = partPages(
  "split-actions",
  `<span id="root">
    <svg><path data-slot="split-actions-shell" /></svg>
    ${row("rest", `<button id="pay">Pay</button><button id="ask">Ask</button>`)}
    ${row(
      "first",
      `<button data-value="card">Card</button>
       <button data-value="cash">Cash</button>
       <button id="from-pay" data-back>Back</button>`,
    )}
    ${row(
      "second",
      `<button id="from-ask" data-back>Back</button>
       <button data-value="link">Link</button>
       <button data-value="mail">Mail</button>`,
    )}
  </span>
  <button id="other">Other</button>`,
);

async function open(): Promise<Page> {
  const page = await start();
  await page.evaluate(() => {
    const selected: string[] = [];
    (window as any).kit.splitActions(document.getElementById("root"), () => ({
      onSelect: (value: string) => selected.push(value),
    }));
    Object.assign(window, { selected });
  });
  return page;
}

const seen = (page: Page) =>
  page.evaluate(() => ({
    state: document.getElementById("root")!.dataset.state ?? "rest",
    focus: document.activeElement!.textContent,
    selected: (window as any).selected as string[],
  }));

it("opens on the first choice, and comes back with the one pressed", async () => {
  const page = await open();
  await clickAt(page, "#ask", 1000);
  expect(await seen(page)).toMatchObject({ state: "second", focus: "Link" });

  await clickAt(page, "[data-value=mail]", 2000);
  expect(await seen(page)).toEqual({
    state: "rest",
    focus: "Ask",
    selected: ["mail"],
  });
  await page.close();
});

it("ignores the second press of a double click", async () => {
  const page = await open();
  await clickAt(page, "#pay", 1000);
  await clickAt(page, "[data-value=card]", 1200);
  expect(await seen(page)).toMatchObject({ state: "first", selected: [] });
  await page.close();
});

it.each([
  ["the way back", (page: Page) => clickAt(page, "#from-pay", 2000)],
  ["Escape", (page: Page) => page.keyboard.press("Escape")],
  ["a press outside", (page: Page) => page.click("#other")],
  ["leaving", (page: Page) => page.focus("#other")],
])("selects nothing on %s", async (_way, drop) => {
  const page = await open();
  await clickAt(page, "#pay", 1000);
  await drop(page);
  expect(await seen(page)).toMatchObject({ state: "rest", selected: [] });
  await page.close();
});
