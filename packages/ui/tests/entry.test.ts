// The controls that take a number, a code, a password or a file, and the bars
// that show a reading, in every framework.

import type { Page } from "playwright";
import { expect, test } from "vitest";

import { eachFramework, problemsOf } from "./scenes.ts";

const logOf = (page: Page) => page.locator("#log").textContent();

const sentBy = (page: Page) =>
  page
    .locator("form")
    .evaluate((form: HTMLFormElement) =>
      Object.fromEntries(new FormData(form)),
    );

const namesSentBy = (page: Page) =>
  page
    .locator("form")
    .evaluate((form: HTMLFormElement) =>
      new FormData(form).getAll("notes").map((file) => (file as File).name),
    );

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

  test("a number is typed, stepped, kept in its range and sent plain", async () => {
    const page = await open("Counting");
    const problems = problemsOf(page);
    const guests = page.getByRole("spinbutton", { name: "Guests" });
    const price = page.getByRole("spinbutton", { name: "Price" });
    const more = page.getByRole("button", { name: "Increase" }).first();

    await more.click();
    await expect.poll(() => logOf(page)).toBe("to 3,at 3,");
    await guests.press("ArrowUp");
    await expect.poll(() => guests.inputValue()).toBe("4");
    await guests.fill("40");
    await page.getByRole("button", { name: "Redraw" }).dispatchEvent("click");
    await expect.poll(() => logOf(page)).toContain("redraw,");
    expect(await guests.inputValue()).toBe("40");
    await guests.blur();
    await expect.poll(() => guests.inputValue()).toBe("12");
    await expect.poll(() => more.isDisabled()).toBe(true);

    expect(await price.inputValue()).toBe("$1,200.00");
    await price.fill("1,305.5");
    await price.press("Enter");
    await expect.poll(() => price.inputValue()).toBe("$1,305.50");
    await expect
      .poll(() => sentBy(page))
      .toEqual({
        guests: "12",
        price: "1305.5",
      });

    await page.getByRole("button", { name: "Reset" }).click();
    await expect.poll(() => guests.inputValue()).toBe("2");
    await expect.poll(() => price.inputValue()).toBe("$1,200.00");
    expect(problems).toEqual([]);
  });

  test("dragging a number's label turns it like a dial", async () => {
    const page = await open("Counting");
    const opacity = page.getByRole("spinbutton", { name: "Opacity" });
    const label = page.locator('[data-slot="field-label"]', {
      hasText: "Opacity",
    });
    const box = (await label.boundingBox())!;
    const [x, y] = [box.x + 10, box.y + box.height / 2];

    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 20, y, { steps: 5 });
    await page.mouse.up();

    await expect.poll(() => opacity.inputValue()).toBe("60");
  });

  test("a code takes a pasted text, says when it is whole and resets", async () => {
    const page = await open("Coding");
    const problems = problemsOf(page);
    const code = page.getByRole("textbox", { name: "Code" });
    const drawn = () =>
      page.locator('[data-slot="otp-input-slot"]').allTextContents();

    await code.pressSequentially("1x2");
    await expect.poll(drawn).toEqual(["1", "2", "", "", "", ""]);
    await code.fill("123 456");
    await expect.poll(() => logOf(page)).toBe("whole 123456");
    expect(await drawn()).toEqual(["1", "2", "3", "4", "5", "6"]);
    expect(await sentBy(page)).toEqual({ code: "123456" });

    await page.getByRole("button", { name: "Reset" }).click();
    await expect.poll(drawn).toEqual(["", "", "", "", "", ""]);
    expect(problems).toEqual([]);
  });

  test("a password shows on demand and hides before it is sent", async () => {
    const page = await open("Hiding");
    const password = page.getByLabel("Password", { exact: true });
    const toggle = page.getByRole("button", { name: "Show password" });

    await password.fill("secret");
    await toggle.click();
    await expect.poll(() => password.getAttribute("type")).toBe("text");
    expect(await toggle.getAttribute("aria-pressed")).toBe("true");
    expect(await password.evaluate((el) => el === document.activeElement)).toBe(
      true,
    );

    await page.getByRole("button", { name: "Sign in" }).click();
    await expect.poll(() => password.getAttribute("type")).toBe("password");
    expect(await password.inputValue()).toBe("secret");
  });

  test("files are checked, listed, removed and sent with the form", async () => {
    const page = await open("Dropping");
    const problems = problemsOf(page);
    const input = page.getByLabel("Notes", { exact: true });
    const rows = page.locator('[data-slot="file-input-item"]');
    const file = (name: string, text: string) => ({
      name,
      mimeType: "text/plain",
      buffer: Buffer.from(text),
    });

    await input.setInputFiles([
      file("a.txt", "one"),
      file("long.txt", "more than ten"),
      file("b.pdf", "two"),
    ]);
    await expect.poll(() => logOf(page)).toBe("long.txt size,b.pdf type");
    await expect.poll(() => rows.count()).toBe(1);
    await input.setInputFiles([file("c.txt", "three")]);
    await expect.poll(() => rows.count()).toBe(2);
    expect(await namesSentBy(page)).toEqual(["a.txt", "c.txt"]);

    await page.getByRole("button", { name: "Remove a.txt" }).click();
    await expect.poll(() => namesSentBy(page)).toEqual(["c.txt"]);
    await page.getByRole("button", { name: "Reset" }).click();
    await expect.poll(() => rows.count()).toBe(0);
    expect(problems).toEqual([]);
  });
});
