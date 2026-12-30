import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { bundleAsync } from "lightningcss";
import { chromium } from "playwright";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);

async function themeCss(): Promise<string> {
  const { code } = await bundleAsync({
    filename: fileURLToPath(new URL("./fixtures/app.css", import.meta.url)),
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
  [browser, css] = await Promise.all([chromium.launch(), themeCss()]);
});
afterAll(() => browser?.close());

/** A phone page with `body` in it, handed to `read` and then closed. */
async function onPhone<T>(
  body: string,
  read: (page: Awaited<ReturnType<typeof browser.newPage>>) => Promise<T>,
): Promise<T> {
  const page = await browser.newPage({ viewport: { width: 360, height: 640 } });
  try {
    await page.setContent(`<!doctype html><style>${css}</style>${body}`);
    return await read(page);
  } finally {
    await page.close();
  }
}

describe("prose on a phone", () => {
  it("keeps its line height around subscripts and superscripts", async () => {
    const heights = await onPhone(
      `<div class="ui-prose"><p>H2 and note 1</p><p>H<sub>2</sub> and note<sup>1</sup></p></div>`,
      (page) =>
        page
          .locator("p")
          .evaluateAll((lines) =>
            lines.map((line) => line.getBoundingClientRect().height),
          ),
    );
    expect(heights[1]).toBe(heights[0]);
  });

  it("scrolls a wide table in its own box", async () => {
    const cells = "<td>Concentration</td>".repeat(8);
    const widths = await onPhone(
      `<div class="ui-prose"><table><tr>${cells}</tr></table></div>`,
      (page) =>
        page.evaluate(() => {
          const { scrollWidth, clientWidth } = document.documentElement;
          const table = document.querySelector("table")!;
          return {
            page: scrollWidth - clientWidth,
            table: table.scrollWidth - table.clientWidth,
          };
        }),
    );
    // Below zero when the page leaves room for a scrollbar.
    expect(widths.page).toBeLessThanOrEqual(0);
    expect(widths.table).toBeGreaterThan(0);
  });
});
