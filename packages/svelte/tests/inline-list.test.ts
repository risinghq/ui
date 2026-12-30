// A list written in the markup is made anew when what it reads changes.

import { chromium } from "playwright";
import { expect, test } from "vitest";

import { bundle } from "../../theme/tests/framework.ts";

test("a row keeps its focus when its list is made anew", async () => {
  const [browser, files] = await Promise.all([
    chromium.launch(),
    bundle("svelte", "inline-list"),
  ]);
  const page = await browser.newPage();
  await page.setContent(`<style>${files.css}</style><div id="root"></div>`);
  await page.addScriptTag({ content: files.js });

  await page.getByRole("radio", { name: "Mon, 3 free" }).focus();
  await page.keyboard.press("t");

  const focused = page.locator(":focus");
  await expect.poll(() => focused.textContent()).toBe("Mon, 2 free");
  await browser.close();
}, 60_000);
