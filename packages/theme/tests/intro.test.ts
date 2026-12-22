import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { bundleAsync } from "lightningcss";
import { chromium } from "playwright";
import { describe, expect, it } from "vitest";

import { INTRO_SCRIPT } from "../src/intro.ts";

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

describe("page intro", () => {
  it("plays on the first visit in a session and lands at once after", async () => {
    const css = await themeCss();
    const html =
      `<!doctype html><script>${INTRO_SCRIPT}</script>` +
      `<style>${css} :root { --enter-duration: 4s; }</style>` +
      `<section data-intro><h1 id="intro" data-enter>Hello</h1></section>` +
      `<p id="other" data-enter>Later</p>`;
    const browser = await chromium.launch();
    try {
      const page = await browser.newPage();
      await page.route("http://intro.test/**", (route) =>
        route.fulfill({ body: html, contentType: "text/html" }),
      );
      const opacity = (id: string) =>
        page.evaluate(
          (name) =>
            Number(getComputedStyle(document.getElementById(name)!).opacity),
          id,
        );

      await page.goto("http://intro.test/");
      expect(await opacity("intro")).toBeLessThan(0.5);

      await page.goto("http://intro.test/");
      expect(await opacity("intro")).toBe(1);
      expect(await opacity("other")).toBeLessThan(0.5);

      await page.goto("http://intro.test/pricing/");
      expect(await opacity("intro")).toBeLessThan(0.5);
    } finally {
      await browser.close();
    }
  });
});
