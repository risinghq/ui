import type { Page } from "playwright";
import { expect, test } from "vitest";

import { eachFramework, problemsOf } from "./scenes.ts";

const focused = (page: Page) =>
  page.evaluate(() => {
    const at = document.activeElement!;
    return at.getAttribute("data-value") ?? at.getAttribute("role") ?? at.id;
  });

const said = (page: Page) => page.locator("output").textContent();

async function openCommands(open: (scene: string) => Promise<Page>) {
  const page = await open("Commanding");
  const trigger = page.getByRole("button", { name: "Project" });
  return { page, trigger, menu: page.getByRole("menu", { name: "Project" }) };
}

eachFramework("menu", (open) => {
  test("the arrows open it at either end and go round past an item that is off", async () => {
    const { page, trigger } = await openCommands(open);
    await trigger.press("ArrowUp");
    await expect.poll(() => focused(page)).toBe("delete");
    await page.keyboard.press("Escape");
    await expect.poll(() => said(page)).toBe("true,false,");

    await trigger.press("ArrowDown");
    await expect.poll(() => focused(page)).toBe("rename");
    const visited = [];
    for (const key of ["ArrowDown", "End", "ArrowDown", "ArrowUp", "Home"]) {
      // oxlint-disable-next-line no-await-in-loop -- Each key starts where the last one ended.
      await page.keyboard.press(key);
      // oxlint-disable-next-line no-await-in-loop -- The same.
      visited.push(await focused(page));
    }
    expect(visited).toEqual(["save", "delete", "rename", "delete", "rename"]);
  });

  test("typing finds an item, with a space inside a word", async () => {
    const { page, trigger } = await openCommands(open);
    await trigger.press("Enter");
    await expect.poll(() => focused(page)).toBe("rename");

    await page.keyboard.type("save a");
    expect(await focused(page)).toBe("save");
    await page.waitForTimeout(600);
    await page.keyboard.type("ss");
    expect(await focused(page)).toBe("save");
    await page.keyboard.type("s");
    expect(await focused(page)).toBe("send");

    await page.waitForTimeout(600);
    await page.keyboard.press("Space");
    await expect.poll(() => said(page)).toBe("true,send,false,");
  });

  test("Tab closes it and goes on from its button", async () => {
    const { page, trigger, menu } = await openCommands(open);
    await trigger.press("Enter");
    await expect.poll(() => focused(page)).toBe("rename");
    await page.keyboard.press("Tab");
    await menu.waitFor({ state: "hidden" });
    expect(await page.evaluate(() => document.activeElement!.textContent)).toBe(
      "After",
    );
  });

  test("the pointer highlights one item at a time and picks it", async () => {
    const { page, trigger, menu } = await openCommands(open);
    await trigger.click();
    await expect.poll(() => focused(page)).toBe("menu");
    await menu.getByRole("menuitem", { name: "Send" }).hover();
    expect(await focused(page)).toBe("send");
    await page.mouse.move(700, 500);
    expect(await focused(page)).toBe("menu");

    await menu.getByRole("menuitem", { name: "Save as" }).click();
    await menu.waitFor({ state: "hidden" });
    await expect.poll(() => said(page)).toBe("true,save,false,");
    await expect
      .poll(() => trigger.evaluate((el) => el === document.activeElement))
      .toBe(true);
  });

  test("a dialog an item opens keeps the focus", async () => {
    const { page, trigger } = await openCommands(open);
    await trigger.press("ArrowUp");
    await expect.poll(() => focused(page)).toBe("delete");
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog", { name: "Sure?" });
    await dialog.waitFor();
    await page.waitForTimeout(100);
    expect(
      await dialog.evaluate((el) => el.contains(document.activeElement)),
    ).toBe(true);
  });

  test("an owner can keep it shut", async () => {
    const page = await open("Refusing");
    await page.getByRole("button", { name: "More" }).click();
    await expect.poll(() => said(page)).toBe("true,");
    await page.getByRole("menu").waitFor({ state: "hidden" });
  });

  test("it breaks no accessibility rule", async () => {
    const { page, trigger, menu } = await openCommands(open);
    await trigger.click();
    await menu.waitFor();
    expect(await problemsOf(page)).toEqual([]);
  });
});
