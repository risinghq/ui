import { fileURLToPath } from "node:url";

import solid from "@solidjs/vite-plugin";
import { chromium, type Page } from "playwright";
import { build } from "vite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

let browser: Awaited<ReturnType<typeof chromium.launch>>;
beforeAll(async () => {
  browser = await chromium.launch();
});
afterAll(() => browser?.close());

/** The chat fixture: a log, reactions and a composer, as one script and sheet. */
async function bundle(framework: string) {
  const fixture = `../../${framework}/tests/fixtures/chat.tsx`;
  const out = await build({
    configFile: false,
    logLevel: "silent",
    plugins: framework === "solid" ? [solid()] : [],
    define: { "process.env.NODE_ENV": '"development"' },
    build: {
      write: false,
      lib: {
        entry: fileURLToPath(new URL(fixture, import.meta.url)),
        formats: ["iife"],
        name: "kit",
      },
    },
  });
  const [result] = Array.isArray(out) ? out : [out];
  if (!("output" in result)) throw new Error("no output");
  let css = "";
  for (const file of result.output)
    if (file.type === "asset") css += String(file.source);
  return { css, js: result.output[0].code };
}

type Files = Awaited<ReturnType<typeof bundle>>;

async function load(files: Files): Promise<Page> {
  const page = await browser.newPage();
  await page.setContent(
    `<style>${files.css}</style><div id="root" style="width: 480px"></div>`,
  );
  await page.addScriptTag({ content: files.js });
  await page.getByRole("textbox", { name: "Message" }).waitFor();
  return page;
}

const messages = (page: Page) =>
  page.locator('[data-slot="message"]').allTextContents();

describe.each(["react", "solid"])("the %s chat", (framework) => {
  let files: Files;
  beforeAll(async () => {
    files = await bundle(framework);
  }, 60_000);

  it("sends on Enter, breaks lines on Shift+Enter, and stops while busy", async () => {
    const page = await load(files);
    const field = page.getByRole("textbox", { name: "Message" });
    await field.press("Enter");
    expect(await messages(page)).toEqual([]);

    await field.pressSequentially("Hi");
    await field.press("Shift+Enter");
    await field.pressSequentially("there");
    await field.press("Enter");
    expect(await messages(page)).toEqual(["Hi\nthere"]);
    await expect.poll(() => field.inputValue()).toBe("");

    await field.pressSequentially("Again");
    await field.press("Enter");
    expect(await messages(page)).toHaveLength(1);
    await page.getByRole("button", { name: "Stop" }).click();
    await page.getByRole("button", { name: "Send" }).click();
    expect(await messages(page)).toEqual(["Hi\nthere", "Again"]);
    await page.close();
  });

  it("adds a reaction from the keyboard and toggles a chip", async () => {
    const page = await load(files);
    const add = page.getByRole("button", { name: "Add reaction" });
    await add.focus();
    await page.keyboard.press("Enter");
    await page.getByRole("button", { name: "Party", exact: true }).click();
    const party = page.locator('[data-slot="reaction"][aria-pressed="true"]');
    await expect.poll(() => party.count()).toBe(1);
    await expect
      .poll(() =>
        page.getByRole("button", { name: "Party", exact: true }).count(),
      )
      .toBe(0);

    const thumbs = page.locator('[data-slot="reaction"]').first();
    await thumbs.click();
    await expect.poll(() => thumbs.getAttribute("aria-pressed")).toBe("true");
    await expect
      .poll(() => thumbs.locator('[data-slot="visually-hidden"]').textContent())
      .toBe("3");
    await page.close();
  });
});
