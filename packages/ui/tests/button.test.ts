import type { Locator } from "playwright";
import { expect, test } from "vitest";

import { eachFramework, problemsOf } from "./scenes.ts";

const hasFocus = (button: Locator) =>
  button.evaluate((el) => el === document.activeElement);

eachFramework("button", (open) => {
  test("a button that works takes no second press and keeps the focus", async () => {
    const page = await open("Working");
    const save = page.getByRole("button", { name: "Save" });
    const log = page.locator("output");

    await save.press("Enter");
    await expect.poll(() => save.getAttribute("aria-busy")).toBe("true");
    await save.press("Enter");
    expect(await log.textContent()).toBe("saved,sent");
    expect(await hasFocus(save)).toBe(true);

    await page.getByRole("button", { name: "Finish" }).click();
    await expect.poll(() => save.getAttribute("aria-busy")).toBeNull();
    await save.press("Enter");
    await expect.poll(() => log.textContent()).toBe("saved,sent,saved,sent");
  });

  test("long work is said once", async () => {
    const page = await open("Working");
    await page.getByRole("button", { name: "Save" }).click();
    await expect
      .poll(() => page.getByRole("status").allTextContents())
      .toContain("Still saving");
  });

  test("a press that fails frees the button and is not swallowed", async () => {
    const page = await open("Failing");
    const problems = problemsOf(page);
    const button = page.getByRole("button");

    await button.click();
    await expect.poll(() => problems.join()).toContain("offline");
    expect(await button.getAttribute("aria-busy")).toBeNull();
  });

  test("a disabled button does nothing, and can keep its place in the tab order", async () => {
    const page = await open("Resting");
    const focusable = page.getByRole("button", { name: "Focusable" });

    await page.keyboard.press("Tab");
    expect(await hasFocus(focusable)).toBe(true);
    await page.keyboard.press("Enter");
    await page.getByRole("button", { name: "Native" }).click({ force: true });
    expect(await page.locator("output").textContent()).toBe("0");
    expect(await focusable.getAttribute("aria-disabled")).toBe("true");
  });

  test("a look is an attribute, and the default ones say nothing", async () => {
    const page = await open("Looks");
    const looks = await page
      .locator('[data-slot="button"]')
      .evaluateAll((all) =>
        all.map((el) => [
          el.tagName,
          (el as HTMLElement).dataset.variant ?? "",
          (el as HTMLElement).dataset.size ?? "",
          el.getAttribute("aria-disabled") ?? "",
        ]),
      );
    expect(looks).toEqual([
      ["BUTTON", "primary", "lg", ""],
      ["BUTTON", "", "", ""],
      ["BUTTON", "text", "", ""],
      ["A", "ghost", "", ""],
      ["A", "", "", "true"],
      ["BUTTON", "", "", ""],
    ]);
  });

  test("a button that left the page says nothing about its work", async () => {
    const page = await open("Looks");
    await page.getByRole("button", { name: "Wait" }).click();
    await page.getByRole("button", { name: "Hide" }).click();
    await page.waitForTimeout(1200);
    expect(await page.getByRole("status").allTextContents()).toEqual([]);
  });
});
