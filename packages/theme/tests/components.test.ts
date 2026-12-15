import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { bundleAsync } from "lightningcss";
import { chromium } from "playwright";
import { describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);

/** components.css as a site that wants only the components loads it. */
async function componentsCss(): Promise<string> {
  const { code } = await bundleAsync({
    filename: fileURLToPath(new URL("../src/components.css", import.meta.url)),
    resolver: {
      resolve: (specifier: string, from: string) =>
        specifier.startsWith(".")
          ? join(dirname(from), specifier)
          : require.resolve(specifier),
    },
  });
  return code.toString();
}

const MARKUP = `
  <p><a href="#x">link</a> <code>code</code> <kbd>K</kbd></p>
  <hr />
  <button>plain</button>
  <button data-slot="button">part</button>`;

const PROPS = [
  "color",
  "text-decoration-color",
  "text-underline-offset",
  "padding",
  "border",
  "border-radius",
  "background-color",
  "font-family",
  "font-size",
  "height",
  "margin",
  "touch-action",
  "outline",
];

describe("components.css", () => {
  it("leaves elements outside a component as the browser draws them", async () => {
    const css = await componentsCss();
    const browser = await chromium.launch();
    try {
      const page = await browser.newPage();
      const look = (selector: string) =>
        page.evaluate(
          ([sel, props]) => {
            const style = getComputedStyle(document.querySelector(sel)!);
            return props.map((p) => style.getPropertyValue(p));
          },
          [selector, PROPS] as const,
        );
      const elements = ["a", "code", "kbd", "hr", "button:not([data-slot])"];

      await page.setContent(MARKUP);
      const bare = await Promise.all(elements.map(look));
      const part = await look("[data-slot=button]");
      await page.focus("a");
      const focused = await look("a");

      await page.setContent(`<style>${css}</style>${MARKUP}`);
      expect(await Promise.all(elements.map(look))).toEqual(bare);
      await page.focus("a");
      expect(await look("a")).toEqual(focused);
      expect(await look("[data-slot=button]")).not.toEqual(part);
    } finally {
      await browser.close();
    }
  });
});
