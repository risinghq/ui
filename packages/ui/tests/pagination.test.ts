import type { Page } from "playwright";
import { expect, test } from "vitest";

import { eachFramework, problemsOf } from "./scenes.ts";

const said = (page: Page) => page.locator("output").textContent();

const currentIn = (page: Page, label: string) =>
  page
    .getByRole("navigation", { name: label })
    .locator("[aria-current=page]")
    .textContent();

eachFramework("pagination", (open) => {
  test("a step keeps the focus at either end, and turns nothing past it", async () => {
    const page = await open("Turning");
    const row = page.getByRole("navigation", { name: "Buttons" });
    const next = row.getByRole("button", { name: "Next page" });

    await row.getByRole("button", { name: "10", exact: true }).click();
    await expect.poll(() => next.getAttribute("aria-disabled")).toBe("true");
    await next.press("Enter");
    await row.getByRole("button", { name: "Previous page" }).press("Enter");

    await expect.poll(() => said(page)).toBe("10,9,");
    await expect.poll(() => currentIn(page, "Buttons")).toBe("9");
    expect(await problemsOf(page)).toEqual([]);
  });

  test("a link turns the page here, and is left alone for a new tab", async () => {
    const page = await open("Turning");
    const row = page.getByRole("navigation", { name: "Links" });

    await row
      .getByRole("link", { name: "3", exact: true })
      .click({ modifiers: ["ControlOrMeta"] });
    expect(await said(page)).toBe("");
    await row.getByRole("link", { name: "3", exact: true }).click();

    await expect.poll(() => said(page)).toBe("3,");
    expect(new URL(page.url()).hash).toBe("#page-3");
    expect(await currentIn(page, "Links")).toBe("3");
  });

  test("a table's search goes back to a page that exists", async () => {
    const page = await open("Listing");
    await page.getByRole("button", { name: "3", exact: true }).click();
    const rows = page.locator("tbody tr");
    await expect.poll(() => rows.count()).toBe(5);

    await page
      .getByRole("searchbox")
      .or(page.getByRole("textbox"))
      .fill("Person 1");
    await expect.poll(() => rows.count()).toBe(10);
    expect(await rows.first().textContent()).toContain("Person 10");
    expect(await page.getByRole("navigation").count()).toBe(0);
  });
});
