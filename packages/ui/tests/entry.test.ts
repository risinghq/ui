// The controls that take a number, a code, a password or a file, and the bars
// that show a reading, in every framework.

import type { Page } from "playwright";
import { expect, test } from "vitest";

import { eachFramework, problemsOf } from "./scenes.ts";

const logOf = (page: Page) => page.locator("#log").textContent();

eachFramework("entry", (open) => {
  test("a slider reads as its format says, reports its moves and resets", async () => {
    const page = await open("Sliding");
    const problems = problemsOf(page);
    const size = page.getByRole("slider", { name: "Size" });
    const reading = page.locator("output").first();

    expect(await size.getAttribute("aria-valuetext")).toBe("Medium");
    await size.press("ArrowRight");
    await expect.poll(() => logOf(page)).toBe("to 2,at 2,");
    expect(await reading.textContent()).toBe("Large");
    expect(await size.getAttribute("aria-valuetext")).toBe("Large");

    await page.getByRole("button", { name: "Reset" }).click();
    await expect.poll(() => reading.textContent()).toBe("Medium");
    expect(await size.inputValue()).toBe("1");
    expect(problems).toEqual([]);
  });

  test("a slider whose owner refuses the move goes back", async () => {
    const page = await open("Sliding");
    const held = page.getByRole("slider", { name: "Held" });

    await held.press("ArrowRight");

    await expect.poll(() => logOf(page)).toBe("asked 0.3,");
    await expect.poll(() => held.inputValue()).toBe("0.25");
    expect(await page.locator("output").last().textContent()).toBe("25%");
  });

  test("a bar tells its share, and says nothing of an unknown one", async () => {
    const page = await open("Reading");
    const known = page.getByRole("progressbar", { name: "Export" });
    const unknown = page.getByRole("progressbar", { name: "Connecting" });
    const seats = page.getByRole("meter", { name: "Seats" });

    expect(await known.getAttribute("aria-valuetext")).toBe("62%");
    expect(await unknown.getAttribute("aria-valuenow")).toBe(null);
    expect(await unknown.getAttribute("aria-valuetext")).toBe(null);
    expect(await seats.getAttribute("aria-valuetext")).toBe("50%");
  });
});
