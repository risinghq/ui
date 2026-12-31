import { fileURLToPath } from "node:url";

import { chromium } from "playwright";
import { expect, it } from "vitest";

const sheet = (name: string) => ({
  path: fileURLToPath(new URL(`../src/${name}.css`, import.meta.url)),
});

const item = (question: string, open = "") => `
  <details data-slot="accordion-item" name="order" ${open}>
    <summary data-slot="accordion-trigger">${question}</summary>
    <div data-slot="accordion-panel"><p style="height: 100px">Answer</p></div>
  </details>`;

it("moves a <details> item open and turns its icon", async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.setContent(
      `<div data-slot="accordion">${item("First", "open")}${item("Second")}</div>`,
    );
    await page.addStyleTag(sheet("tokens"));
    await page.addStyleTag(sheet("accordion"));
    const heights = () =>
      page
        .locator("details")
        .evaluateAll((all) =>
          all.map((el) => (el as HTMLElement).offsetHeight),
        );
    const isTurned = (index: number, turn: string) =>
      page.waitForFunction(
        ([at, rotate]) =>
          getComputedStyle(document.querySelectorAll("summary")[at]!, "::after")
            .rotate === rotate,
        [index, turn] as const,
      );
    await isTurned(0, "180deg");
    await page.waitForFunction(
      () => document.querySelector("details")!.offsetHeight > 140,
    );
    const [open, shut] = await heights();

    const atOnce = await page.evaluate(() => {
      const second = document.querySelectorAll("details")[1]!;
      second.querySelector("summary")!.click();
      return second.offsetHeight;
    });
    expect(atOnce).toBe(shut);

    await isTurned(0, "none");
    await isTurned(1, "180deg");
    await expect.poll(heights).toEqual([shut, open]);
  } finally {
    await browser.close();
  }
});
