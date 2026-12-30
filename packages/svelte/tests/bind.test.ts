// A variable bound to a part and the part follow each other.

import { chromium, type Page } from "playwright";
import { afterAll, beforeAll, expect, test } from "vitest";

import { bundle, type Files } from "../../theme/tests/framework.ts";

let browser: Awaited<ReturnType<typeof chromium.launch>>;
let files: Files;

beforeAll(async () => {
  [browser, files] = await Promise.all([
    chromium.launch(),
    bundle("svelte", "bind"),
  ]);
}, 60_000);
afterAll(() => browser?.close());

async function open(): Promise<Page> {
  const page = await browser.newPage();
  await page.setContent(`<style>${files.css}</style><div id="root"></div>`);
  await page.addScriptTag({ content: files.js });
  return page;
}

const held = (page: Page) => page.locator("output").textContent();

test("the variables hold what a person does", async () => {
  const page = await open();

  await page.getByLabel("Name").fill("Leo");
  await page.getByRole("slider", { name: "Level" }).press("ArrowRight");

  await expect.poll(() => held(page)).toBe("false Leo 21");
});

test("the parts show what the variables are set to", async () => {
  const page = await open();

  await page.getByRole("button", { name: "Set" }).click();

  await page.getByRole("dialog", { name: "Rename" }).waitFor();
  await page.keyboard.press("Escape");
  await expect.poll(() => held(page)).toBe("false Eva 60");
  expect(await page.getByLabel("Name").inputValue()).toBe("Eva");
  expect(await page.getByRole("slider", { name: "Level" }).inputValue()).toBe(
    "60",
  );
});

test("a change the owner refuses does not show", async () => {
  const page = await open();

  await page.getByLabel("Locked").pressSequentially("!");

  expect(await page.getByLabel("Locked").inputValue()).toBe("fixed");
});
