import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { bundleAsync } from "lightningcss";
import { chromium } from "playwright";
import { describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);

/** The theme as a site without Tailwind loads it: index.css then components.css. */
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

describe("reader scheme", () => {
  it("follows data-scheme over the system scheme", async () => {
    const css = await themeCss();
    const browser = await chromium.launch();
    try {
      const page = await browser.newPage({ colorScheme: "light" });
      await page.setContent(`<style>${css}</style><body>text</body>`);
      const look = () =>
        page.evaluate(() => ({
          scheme: getComputedStyle(document.documentElement).colorScheme,
          bg: getComputedStyle(document.body).backgroundColor,
        }));
      const system = await look();
      // setScheme in prefs.ts writes this attribute.
      await page.evaluate(
        () => (document.documentElement.dataset.scheme = "dark"),
      );
      const dark = await look();
      expect(dark.scheme).toBe("dark");
      expect(dark.bg).not.toBe(system.bg);
      await page.evaluate(
        () => (document.documentElement.dataset.scheme = "light"),
      );
      expect(await look()).toEqual({ ...system, scheme: "light" });
    } finally {
      await browser.close();
    }
  });

  it("keeps the one scheme a brand sets", async () => {
    const css = await themeCss();
    const browser = await chromium.launch();
    try {
      const page = await browser.newPage({ colorScheme: "light" });
      await page.setContent(
        `<style>${css}
        @layer rising-brand { :root { color-scheme: dark } }</style>`,
      );
      const scheme = await page.evaluate(
        () => getComputedStyle(document.documentElement).colorScheme,
      );
      expect(scheme).toBe("dark");
    } finally {
      await browser.close();
    }
  });
});
