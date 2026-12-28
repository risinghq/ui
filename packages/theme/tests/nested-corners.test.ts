import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { bundleAsync } from "lightningcss";
import { chromium } from "playwright";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);

const SHEETS = ["index", "components", "board", "navigation-menu"];

async function sheetCss(name: string): Promise<string> {
  const { code } = await bundleAsync({
    filename: fileURLToPath(new URL(`../src/${name}.css`, import.meta.url)),
    resolver: {
      resolve: (specifier: string, from: string) =>
        specifier.startsWith(".")
          ? join(dirname(from), specifier)
          : require.resolve(specifier),
    },
  });
  return code.toString();
}

let browser: Awaited<ReturnType<typeof chromium.launch>>;
let css: string;

beforeAll(async () => {
  const [chrome, ...sheets] = await Promise.all([
    chromium.launch(),
    ...SHEETS.map(sheetCss),
  ]);
  browser = chrome;
  css = sheets.join("\n");
});
afterAll(() => browser?.close());

/** The corner of #box in px, once the page has rendered `body`. */
async function boxCorner(body: string, head = ""): Promise<number> {
  const page = await browser.newPage();
  try {
    await page.setContent(`<style>${css}</style>${head}${body}`);
    return await page
      .locator("#box")
      .evaluate((box) => Number.parseFloat(getComputedStyle(box).borderRadius));
  } finally {
    await page.close();
  }
}

describe("a box in a nest", () => {
  it.each([
    ["shares the centre of the outer corner", "24px", "8px", "2px", 14],
    ["keeps a small corner when the inset is wide", "12px", "20px", "0px", 4],
    ["is never rounder than its surface", "2px", "8px", "0px", 2],
    ["measures an em inset on the surface", "24px", "0.5em", "0px", 16],
  ])("%s", async (_, radius, inset, edge, expected) => {
    const corner = await boxCorner(
      `<div data-nest style="font-size: 16px; --nest-radius: ${radius}; --nest-inset: ${inset}; --nest-edge: ${edge}">
        <div id="box" style="font-size: 32px">Box</div>
      </div>`,
    );
    expect(corner).toBe(expected);
  });

  it("starts again from the defaults in a nest inside a nest", async () => {
    const inner = `<div data-nest><div id="box">Box</div></div>`;
    const alone = await boxCorner(inner);
    const nested = await boxCorner(
      `<div data-nest style="--nest-radius: 40px; --nest-inset: 2px">${inner}</div>`,
    );
    expect(nested).toBe(alone);
  });

  it("leaves a button its own corners", async () => {
    const button = `<button id="box" data-slot="button">Save</button>`;
    const alone = await boxCorner(button);
    const nested = await boxCorner(
      `<div data-nest style="--nest-radius: 40px">${button}</div>`,
    );
    expect(nested).toBe(alone);
  });
});

describe("a part's inner boxes", () => {
  it.each([
    [
      "a menu item",
      "--radius-popover: 20px",
      `<div data-slot="menu-content"><div id="box" data-slot="menu-item">Copy</div></div>`,
      15,
    ],
    [
      "a board card",
      "--radius-card: 20px",
      `<div data-slot="board-lane"><div id="box" data-slot="board-card">Task</div></div>`,
      11,
    ],
    [
      "a navigation panel link",
      "--nav-panel-radius: 20px; --nav-panel-padding: 6px",
      `<div data-slot="navigation-menu-content"><a id="box" data-slot="navigation-menu-link" href="#">Docs</a></div>`,
      13,
    ],
  ])("follow the surface around %s", async (_, tokens, body, expected) => {
    const corner = await boxCorner(body, `<style>:root { ${tokens} }</style>`);
    expect(corner).toBe(expected);
  });
});
