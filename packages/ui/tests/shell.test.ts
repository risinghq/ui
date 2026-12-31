// The links of an app's shell, in every framework.

import type { Page } from "playwright";
import { expect, test } from "vitest";

import { eachFramework } from "./scenes.ts";

const readAloud = (page: Page, role: "complementary" | "navigation") =>
  page.getByRole(role).ariaSnapshot();

eachFramework("shell", (open) => {
  test("a link says how many things wait after its name, and nothing for none", async () => {
    const page = await open("Waiting");

    const sidebar = await readAloud(page, "complementary");
    expect(sidebar).toContain('link "Chats 3"');
    expect(sidebar).toContain('link "Orders"');

    // The bottom tabs show on a phone only.
    await page.setViewportSize({ width: 390, height: 800 });
    const tabs = await readAloud(page, "navigation");
    expect(tabs).toContain('link "Chats 99+"');
    expect(tabs).toContain('link "Orders"');
  });
});
