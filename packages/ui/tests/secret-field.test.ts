import type { Page } from "playwright";
import { describe, expect, it } from "vitest";

import { coverSecret } from "../src/secret-field.ts";
import { partPages } from "./part-page.ts";

const SECRET = "4485 1996 2057 7516";
const BUTTON = "[data-slot=secret-field-button]";

const start = partPages(
  "secret-field",
  `<span id="root">
    <span data-slot="secret-field-covered">4485 ×××× ×××× 7516</span>
    <span data-slot="secret-field-text"></span>
    <button data-slot="secret-field-button"></button>
    <span data-slot="secret-field-status" role="status"></span>
  </span>`,
);

/** The clock stands still, and the clipboard takes the text or refuses it. */
async function open(takesText = true): Promise<Page> {
  const page = await start((blank) => blank.clock.install({ time: 0 }));
  await page.evaluate(
    ([value, isTaken]) => {
      const copied: string[] = [];
      const writeText = async (text: string) => {
        if (!isTaken) throw new Error("refused");
        copied.push(text);
      };
      Object.defineProperty(navigator, "clipboard", { value: { writeText } });
      (window as any).kit.secretField(document.getElementById("root"), () => ({
        value,
        hideAfter: 4000,
        showLabel: "Show",
        copyLabel: "Copy",
        copiedLabel: "Copied",
        failedLabel: "Not copied",
        hiddenLabel: "Covered",
      }));
      Object.assign(window, { copied });
    },
    [SECRET, takesText] as const,
  );
  return page;
}

const press = (page: Page, detail = 1) =>
  page.locator(BUTTON).dispatchEvent("click", { detail });

const seen = (page: Page) =>
  page.evaluate(() => ({
    state: document.getElementById("root")!.dataset.state ?? "covered",
    button: document.querySelector("button")!.ariaLabel,
    says: document.querySelector("[role=status]")!.textContent,
    copied: (window as any).copied as string[],
  }));

describe("the cover", () => {
  it("leaves the ends of a long secret in sight, and none of a short one", () => {
    expect(coverSecret(SECRET)).toBe("4485 ×××× ×××× 7516");
    expect(coverSecret("hunter two")).toBe("×××××× ×××");
    expect(coverSecret("🔑key")).toBe("××××");
  });
});

describe("the field", () => {
  it("shows the secret for its time, and then takes it out of the page", async () => {
    const page = await open();
    await press(page);
    expect(await seen(page)).toMatchObject({
      state: "shown",
      button: "Copy",
      says: SECRET,
    });

    await page.clock.runFor(4000);
    expect((await seen(page)).state).toBe("shown");
    await page.clock.runFor(5000);
    expect(await seen(page)).toMatchObject({
      state: "covered",
      button: "Show",
      says: "Covered",
    });
    expect(await page.content()).not.toContain("1996");
    await page.close();
  });

  it("copies the secret, and covers it sooner", async () => {
    const page = await open();
    await press(page);
    await press(page);
    expect(await seen(page)).toMatchObject({
      state: "copied",
      says: "Copied",
      copied: [SECRET],
    });
    await page.clock.runFor(1000);
    expect((await seen(page)).state).toBe("covered");
    await page.close();
  });

  it("does not copy with the second press of a double click", async () => {
    const page = await open();
    await press(page);
    await press(page, 2);
    expect(await seen(page)).toMatchObject({ state: "shown", copied: [] });
    await page.close();
  });

  it("says so when the clipboard refuses", async () => {
    const page = await open(false);
    await press(page);
    await press(page);
    expect(await seen(page)).toMatchObject({
      state: "shown",
      says: "Not copied",
    });
    await page.close();
  });
});
