import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { bundleAsync } from "lightningcss";
import { chromium, type Browser, type Page } from "playwright";
import { afterAll, beforeAll, expect, it } from "vitest";

import webTypes from "../web-types.json";

const MOVES = webTypes.contributions.html.attributes.flatMap(
  ({ name, values }) => values.map((value) => [name, value.name] as const),
);
const FADE = "0 0, 1, blur(0)";

let css: string;
let browser: Browser;
let tab: Page;

beforeAll(async () => {
  const filename = fileURLToPath(new URL("../src/motion.css", import.meta.url));
  css = (await bundleAsync({ filename })).code.toString();
  browser = await chromium.launch();
  tab = await browser.newPage();
});

afterAll(() => browser.close());

// What the entrance of #moves starts from.
async function startOf(html: string): Promise<string> {
  await tab.setContent(`<style>${css}</style>${html}`);

  return tab.locator("#moves").evaluate((node) => {
    const style = getComputedStyle(node);
    const names = ["--from-translate", "--from-scale", "--from-filter"];

    return names.map((name) => style.getPropertyValue(name).trim()).join(", ");
  });
}

it.each(MOVES)("%s plays %s", async (name, value) => {
  const start = await startOf(
    name === "data-stagger"
      ? `<ul ${name}="${value}"><li id="moves">One</li></ul>`
      : `<p id="moves" ${name}="${value}">One</p>`,
  );

  expect(start).toMatch(/blur/);
  expect(start === FADE).toBe(value === "fade");
});

it("ships where package.json says", () => {
  const file = new URL("../../../package.json", import.meta.url);
  const manifest = JSON.parse(readFileSync(file, "utf8"));

  expect(manifest.files).toContain(manifest["web-types"]?.replace("./", ""));
});
