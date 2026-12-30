// The lists a text input drives, a combobox and a list of commands, in every
// framework.

import type { Page } from "playwright";
import { expect, test } from "vitest";

import { eachFramework, problemsOf } from "./scenes.ts";

const logOf = (page: Page) => page.locator("output").textContent();

const boxIn = (page: Page, name: string) =>
  page.getByRole("combobox", { name, exact: true });

const shownIn = (page: Page) => page.getByRole("option").allTextContents();

const highlightedIn = (page: Page) =>
  page.locator("[data-highlighted]").allTextContents();

const sentBy = (page: Page, name: string) =>
  page
    .locator("form")
    .evaluate(
      (form: HTMLFormElement, field) => new FormData(form).get(field),
      name,
    );

eachFramework("list", (open) => {
  test("typing filters a combobox, whatever the accents, and Enter picks", async () => {
    const page = await open("Choosing");
    const problems = problemsOf(page);
    const city = boxIn(page, "City");
    expect(await city.inputValue()).toBe("Cusco");
    expect(await sentBy(page, "city")).toBe("cuz");

    await city.fill("leon");
    await expect.poll(() => shownIn(page)).toEqual(["León"]);
    await expect.poll(() => highlightedIn(page)).toEqual(["León"]);
    expect(await city.getAttribute("aria-expanded")).toBe("true");
    await city.press("Enter");

    await expect.poll(() => logOf(page)).toBe("to leo,");
    expect(await city.inputValue()).toBe("León");
    expect(await city.getAttribute("aria-expanded")).toBe("false");
    expect(await sentBy(page, "city")).toBe("leo");
    expect(problems).toEqual([]);
  });

  test("the arrows open a combobox on its pick and pass what cannot be picked", async () => {
    const page = await open("Choosing");
    const city = boxIn(page, "City");

    await city.press("ArrowDown");
    await expect.poll(() => highlightedIn(page)).toEqual(["Cusco"]);
    await city.press("ArrowDown");
    await expect.poll(() => highlightedIn(page)).toEqual(["Piura"]);
    await city.press("Escape");

    await expect.poll(() => shownIn(page)).toEqual([]);
    expect(await city.inputValue()).toBe("Cusco");
    expect(await logOf(page)).toBe("");
  });

  test("a pointer opens a combobox, picks, and leaves the focus in it", async () => {
    const page = await open("Choosing");
    const city = boxIn(page, "City");

    await page.getByRole("button", { name: "Show options" }).first().click();
    await page.getByRole("option", { name: "Trujillo" }).click();

    await expect.poll(() => city.inputValue()).toBe("Trujillo");
    expect(await logOf(page)).toBe("to tru,");
    expect(
      await city.evaluate((input) => input === document.activeElement),
    ).toBe(true);
  });

  test("leaving a combobox keeps a whole name, clears an empty one and drops the rest", async () => {
    const page = await open("Choosing");
    const city = boxIn(page, "City");

    await city.fill("piura");
    await city.press("Tab");
    await expect.poll(() => city.inputValue()).toBe("Piura");
    await city.fill("Pi");
    await city.press("Tab");
    await expect.poll(() => city.inputValue()).toBe("Piura");
    await city.fill("");
    await city.press("Tab");

    await expect.poll(() => logOf(page)).toBe("to pio,to null,");
    expect(await sentBy(page, "city")).toBe("");
    await page.getByRole("button", { name: "Reset" }).click();
    await expect.poll(() => city.inputValue()).toBe("Cusco");
    await expect.poll(() => sentBy(page, "city")).toBe("cuz");
  });

  test("a combobox whose owner refuses the pick shows the owner's", async () => {
    const page = await open("Choosing");
    const held = boxIn(page, "Held");

    await held.fill("cus");
    await expect.poll(() => highlightedIn(page)).toEqual(["Cusco"]);
    await held.press("Enter");

    await expect.poll(() => logOf(page)).toBe("asked cuz,");
    await expect.poll(() => held.inputValue()).toBe("Lima");
  });

  test("a required combobox says what is missing until one is picked", async () => {
    const page = await open("Choosing");
    const origin = boxIn(page, "Origin");
    const error = page.getByText("Pick where you leave from.");

    await page.getByRole("button", { name: "Send" }).click();
    await expect.poll(() => error.count()).toBe(1);
    await origin.fill("zzz");
    await expect
      .poll(() => page.getByText("We do not go there.").isVisible())
      .toBe(true);
    await origin.fill("lim");
    await expect.poll(() => highlightedIn(page)).toEqual(["Lima"]);
    await origin.press("Enter");

    await expect.poll(() => sentBy(page, "origin")).toBe("Lima");
    await expect.poll(() => error.count()).toBe(0);
  });

  test("a command list ranks by label and keyword, and Enter runs the best", async () => {
    const page = await open("Running");
    const problems = problemsOf(page);
    const search = boxIn(page, "Commands");
    await expect.poll(() => highlightedIn(page)).toHaveLength(1);
    expect(
      await search.evaluate((input) => input === document.activeElement),
    ).toBe(true);

    await search.fill("down");
    await expect.poll(() => shownIn(page)).toEqual(["Export"]);
    await search.press("Enter");
    await expect.poll(() => logOf(page)).toBe("csv,");

    await search.fill("bil");
    await expect.poll(() => shownIn(page)).toEqual(["Billing"]);
    await search.fill("zzz");
    await expect
      .poll(() => page.getByText("No command matches.").count())
      .toBe(1);
    await search.press("Escape");
    await expect.poll(() => shownIn(page)).toHaveLength(4);
    expect(problems).toEqual([]);
  });

  test("a command runs by its shortcut and by the arrows, unless it is off", async () => {
    const page = await open("Running");
    const search = boxIn(page, "Commands");

    await search.press("ControlOrMeta+i");
    await expect.poll(() => logOf(page)).toBe("new,");
    await search.press("ArrowUp");
    await expect.poll(() => highlightedIn(page)).toEqual(["Billing"]);
    await search.press("Enter");
    await expect.poll(() => logOf(page)).toBe("new,bills,");

    await page
      .getByRole("option", { name: "Void invoice" })
      .click({ force: true });
    expect(await logOf(page)).toBe("new,bills,");
  });
});
