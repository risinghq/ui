import type { Page } from "playwright";
import { expect, test } from "vitest";

import { eachFramework } from "./scenes.ts";

const answer = (page: Page) =>
  page.getByRole("button", { name: "Answer" }).click();

const names = (page: Page) => page.locator("tbody tr").allInnerTexts();

const count = (page: Page) =>
  page.locator("[data-slot=table-count]").last().innerText();

const isBusy = (page: Page) =>
  page.getByRole("table").getAttribute("aria-busy");

const DOWN_FROM_25 = Array.from({ length: 10 }, (_, i) => `Person ${25 - i}`);

eachFramework("data-table", (open) => {
  test("a table waits with a page of bars, and never says it is empty", async () => {
    const page = await open("Serving");

    expect(await page.locator("tbody tr").count()).toBe(10);
    expect(await isBusy(page)).toBe("true");
    expect(await page.locator("[data-slot=table-empty]").count()).toBe(0);
    expect(await count(page)).toBe("");

    await answer(page);
    await expect.poll(() => count(page)).toBe("1–10 of 25");
    expect(await isBusy(page)).toBeNull();
  });

  test("old rows stay until the server answers with the page asked for", async () => {
    const page = await open("Serving");
    await answer(page);
    const first = page.locator("tbody tr").first();
    await expect.poll(() => first.innerText()).toContain("Person 01");

    await page.getByRole("button", { name: "3", exact: true }).click();
    await expect.poll(() => isBusy(page)).toBe("true");
    expect(await first.innerText()).toContain("Person 01");

    await answer(page);
    await expect.poll(() => first.innerText()).toContain("Person 21");
    expect(await count(page)).toBe("21–25 of 25");
  });

  test("a new order and a new search ask for the first page", async () => {
    const page = await open("Serving");
    await answer(page);
    await page.getByRole("button", { name: "2", exact: true }).click();
    const byName = page.getByRole("button", { name: "Name" });
    await byName.click();
    await byName.click();
    await answer(page);

    await expect
      .poll(async () => (await names(page)).map((name) => name.trim()))
      .toEqual(DOWN_FROM_25);

    await page.getByRole("button", { name: "2", exact: true }).click();
    await page.getByRole("searchbox").fill("Person 0");
    await answer(page);
    await expect.poll(() => count(page)).toBe("1–9 of 9");
  });

  test("rows picked on one page stay picked on the next", async () => {
    const page = await open("Serving");
    await answer(page);
    const all = page.getByRole("checkbox").first();
    await all.click();

    await page.getByRole("button", { name: "2", exact: true }).click();
    await answer(page);
    await expect.poll(() => count(page)).toBe("11–20 of 25");
    expect(await page.locator("tr[data-selected]").count()).toBe(0);

    await page.getByRole("button", { name: "1", exact: true }).click();
    await answer(page);
    await expect.poll(() => page.locator("tr[data-selected]").count()).toBe(10);
  });
});
