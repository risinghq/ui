import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { bundleAsync } from "lightningcss";
import { chromium } from "playwright";
import { describe, expect, it } from "vitest";

import { ON_VIEW_SCRIPT } from "../src/on-view.ts";

const require = createRequire(import.meta.url);

async function themeCss(): Promise<string> {
  const filename = fileURLToPath(
    new URL("./fixtures/app.css", import.meta.url),
  );
  const { code } = await bundleAsync({
    filename,
    resolver: {
      resolve: (specifier: string, from: string) =>
        specifier.startsWith(".")
          ? join(dirname(from), specifier)
          : require.resolve(specifier),
    },
  });
  return code.toString();
}

const page = (script: string, css: string) =>
  `<!doctype html><script>${script}</script>` +
  `<style>${css} :root { --enter-duration: 400ms; }</style>` +
  `<h1 id="top" data-enter data-onview>Hello</h1>` +
  `<div style="height: 3000px"></div>` +
  `<ul data-stagger data-onview><li id="tile">One</li><li>Two</li></ul>` +
  `<div style="display: flex"><p id="left" data-enter data-onview>A</p>` +
  `<p id="right" data-enter data-onview>B</p></div>`;

describe("on-view entrance", () => {
  it("holds an entrance below the fold until it scrolls into view", async () => {
    const css = await themeCss();
    const browser = await chromium.launch();
    try {
      const tab = await browser.newPage({
        viewport: { width: 800, height: 600 },
      });
      const opacity = (id: string) =>
        tab.evaluate(
          (name) =>
            Number(getComputedStyle(document.getElementById(name)!).opacity),
          id,
        );

      await tab.setContent(page(ON_VIEW_SCRIPT, css));
      await tab.waitForTimeout(900);
      expect(await opacity("top")).toBe(1);
      expect(await opacity("tile")).toBe(0);

      await tab.evaluate(() => scrollTo(0, document.body.scrollHeight));
      await tab.waitForTimeout(900);
      expect(await opacity("tile")).toBe(1);

      const delay = (id: string) =>
        tab.evaluate(
          (name) =>
            getComputedStyle(
              document.getElementById(name)!,
            ).transitionDelay.split(",")[0],
          id,
        );
      expect(await delay("left")).toBe("0s");
      expect(await delay("right")).toBe("0.1s");

      const plain = await browser.newPage();
      await plain.setContent(page("", css));
      await plain.waitForTimeout(900);
      expect(
        await plain.evaluate(
          () => getComputedStyle(document.getElementById("tile")!).opacity,
        ),
      ).toBe("1");
    } finally {
      await browser.close();
    }
  });
});
