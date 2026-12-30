import type { Locator, Page } from "playwright";
import { expect, test } from "vitest";

import { eachFramework, problemsOf } from "./scenes.ts";

const focused = (page: Page) =>
  page.evaluate(() => document.activeElement?.textContent);

const pageOverflow = (page: Page) =>
  page.evaluate(() => document.documentElement.style.overflow);

const said = (page: Page) => page.locator("output").textContent();

const settled = (panel: Locator) =>
  panel.evaluate((el) =>
    Promise.all(el.getAnimations().map(({ finished }) => finished)),
  );

type Finger = "first" | "second";

/** Sends touches by the height of each finger. `touchEnd` lifts those named,
 * or all of them. */
async function fingers(page: Page) {
  const client = await page.context().newCDPSession(page);
  const spots = { first: { id: 1, x: 600 }, second: { id: 2, x: 680 } };

  return (
    type: "touchStart" | "touchMove" | "touchEnd",
    heights: Partial<Record<Finger, number>> = {},
  ) =>
    client.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: Object.entries(heights).map(([finger, y]) => ({
        ...spots[finger as Finger],
        y,
      })),
    });
}

eachFramework("overlay", (open) => {
  test.each([
    ["Escape", (page: Page) => page.keyboard.press("Escape")],
    ["a press outside", (page: Page) => page.mouse.click(5, 5)],
    [
      "a close button",
      (page: Page) => page.getByRole("button", { name: "Cancel" }).click(),
    ],
  ])("%s closes a dialog and gives the focus back", async (_, leave) => {
    const page = await open("Editing");
    await page.getByRole("button", { name: "Edit" }).click();
    const dialog = page.getByRole("dialog", { name: "Edit the name" });
    await dialog.waitFor();
    expect(await pageOverflow(page)).toBe("hidden");

    await leave(page);
    await dialog.waitFor({ state: "detached" });
    expect(await focused(page)).toBe("Edit");
    expect(await said(page)).toBe("true,false,");
    expect(await pageOverflow(page)).toBe("");
  });

  test("a dialog stays for text selected out of it and a prevented close", async () => {
    const page = await open("Editing");
    await page.getByRole("button", { name: "Edit" }).click();
    await page.getByRole("textbox").hover();
    await page.mouse.down();
    await page.mouse.move(5, 5);
    await page.mouse.up();
    await page.getByRole("button", { name: "Check" }).click();
    await page.waitForTimeout(50);
    expect(await said(page)).toBe("true,");
  });

  test("an owner who refuses keeps a popover shut and a dialog open", async () => {
    const page = await open("Refusing");
    await page.getByRole("button", { name: "Share" }).click();
    await expect.poll(() => said(page)).toBe("true,");
    await expect.poll(() => page.locator(":popover-open").count()).toBe(0);

    const dialog = page.getByRole("dialog", { name: "Unsaved" });
    await dialog.waitFor();
    await page.keyboard.press("Escape");
    await expect.poll(() => said(page)).toContain("false,");
    expect(await dialog.isVisible()).toBe(true);
  });

  test("a finger throws a drawer over its edge, and a short drag does not", async () => {
    const page = await open("Filtering", { hasTouch: true });
    const touch = await fingers(page);
    const drawer = page.getByRole("dialog", { name: "Filter" });

    async function drag(distance: number) {
      await settled(drawer);
      const from = (await drawer.boundingBox())!.y + 150;
      await touch("touchStart", { first: from });
      await touch("touchMove", { first: from + distance / 2 });
      await touch("touchMove", { first: from + distance });
      // A finger that rests first is not a flick.
      await page.waitForTimeout(120);
      await touch("touchEnd");
    }

    await page.getByRole("button", { name: "Filter" }).click();
    await drawer.waitFor();
    await drag(40);
    expect(await drawer.isVisible()).toBe(true);
    expect(await drawer.getAttribute("data-swiping")).toBeNull();
    await drag(200);
    await drawer.waitFor({ state: "detached" });
  });

  test("a second finger neither moves nor drops the drawer the first one holds", async () => {
    const page = await open("Filtering", { hasTouch: true });
    const touch = await fingers(page);
    const drawer = page.getByRole("dialog", { name: "Filter" });
    const swiped = () =>
      drawer.evaluate((el) => el.style.getPropertyValue("--swiped"));

    await page.getByRole("button", { name: "Filter" }).click();
    await drawer.waitFor();
    await settled(drawer);
    const { y } = (await drawer.boundingBox())!;

    await touch("touchStart", { first: y + 50 });
    await touch("touchMove", { first: y + 80 });
    await expect.poll(swiped).not.toBe("");
    const byFirst = await swiped();

    await touch("touchStart", { first: y + 80, second: y + 150 });
    await touch("touchMove", { first: y + 80, second: y + 290 });
    await touch("touchEnd", { second: y + 290 });
    expect(await swiped()).toBe(byFirst);

    await touch("touchMove", { first: y + 100 });
    await expect
      .poll(async () => Number(await swiped()))
      .toBeGreaterThan(Number(byFirst));
  });

  test("a popover closes when the focus leaves it", async () => {
    const page = await open("Sharing");
    const popover = page.getByRole("dialog", { name: "Share" });

    await page.getByRole("button", { name: "Share" }).press("Enter");
    await popover.waitFor();
    await page.keyboard.press("Tab");
    expect(await popover.isVisible()).toBe(true);
    await page.keyboard.press("Tab");
    await popover.waitFor({ state: "hidden" });
    expect(await focused(page)).toBe("Next");
  });

  test("a picked reaction closes its picker and becomes a chip", async () => {
    const page = await open("Reacting");
    const problems = problemsOf(page);
    const picker = page.getByRole("dialog", { name: "Add reaction" });

    await page.getByRole("button", { name: "Add reaction" }).click();
    await picker.waitFor();
    await settled(picker);
    await picker.getByRole("button", { name: "Thumbs up" }).click();
    await picker.waitFor({ state: "hidden" });
    const chip = page.locator("[data-slot=reaction]");
    expect(await chip.getAttribute("aria-pressed")).toBe("true");
    expect(problems).toEqual([]);
  });

  test("a tooltip shows on keyboard focus, and Escape leaves the dialog around it open", async () => {
    const page = await open("Resting");
    await page.getByRole("button", { name: "Edit" }).press("Enter");
    await page.getByRole("dialog").waitFor();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Shift+Tab");

    const tooltip = page.getByRole("tooltip");
    await tooltip.waitFor();
    await page.keyboard.press("Escape");
    await tooltip.waitFor({ state: "hidden" });
    expect(await page.getByRole("dialog").isVisible()).toBe(true);
  });

  test("a link shows its preview while the pointer rests on it", async () => {
    const page = await open("Resting");
    const preview = page.getByText("Wrote the first program");
    await page.getByRole("link", { name: "Ada" }).hover();
    await preview.waitFor();
    await page.mouse.move(600, 600);
    await expect.poll(() => preview.isVisible()).toBe(false);
  });

  test("a toast can be pressed while a dialog is open, and its action holds it", async () => {
    const page = await open("Toasting");
    const undo = page.getByRole("button", { name: "Undo" });

    await page.getByRole("button", { name: "Remove" }).click();
    await page.getByRole("button", { name: "Edit" }).click();
    await undo.click();
    await expect.poll(() => undo.getAttribute("aria-busy")).toBe("true");
    await page.getByRole("button", { name: "Finish" }).click();
    await undo.waitFor({ state: "detached" });
    expect(await page.getByRole("dialog").isVisible()).toBe(true);
  });

  test("a toast action with an address is a link, and following it ends the toast", async () => {
    const page = await open("Toasting");
    await page.getByRole("button", { name: "Keep" }).click();
    await page.getByRole("link", { name: "Sign in" }).click();
    expect(new URL(page.url()).hash).toBe("#sign-in");
    await page.locator('[data-slot="toast"]').waitFor({ state: "detached" });
  });

  test("a toast with the id of one on screen takes its place", async () => {
    const page = await open("Toasting");
    await page.getByRole("button", { name: "Send" }).click();
    const toasts = page.locator('[data-slot="toast"]');
    await toasts.first().waitFor();
    expect(await toasts.allTextContents()).toEqual(["Could not send"]);
    await expect
      .poll(() => page.getByRole("alert").textContent())
      .toBe("Could not send");
  });

  test("a toast leaves when its time is up, not while the pointer is on it", async () => {
    const page = await open("Toasting");
    await page.clock.install();
    await page.getByRole("button", { name: "Save" }).click();
    const toast = page.locator('[data-slot="toast"]');

    await toast.hover();
    await page.clock.runFor(20_000);
    expect(await toast.count()).toBe(1);
    await page.mouse.move(5, 5);
    await page.clock.runFor(5_100);
    await toast.waitFor({ state: "detached" });
  });

  test("the shortcut opens the search, except in a field", async () => {
    const page = await open("Searching");
    const name = page.getByLabel("Name");

    await name.press("/");
    expect(await page.getByRole("dialog").count()).toBe(0);
    await name.blur();
    await page.keyboard.press("/");
    await page.getByRole("dialog").waitFor();
    await expect
      .poll(() => page.evaluate(() => document.activeElement?.tagName))
      .toBe("INPUT");
  });
});
