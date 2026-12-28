import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { bundleAsync, type Targets } from "lightningcss";
import { chromium } from "playwright";
import { describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);

/** The theme as a site without Tailwind loads it: index.css then components.css. */
async function themeCss(targets?: Targets): Promise<string> {
  const filename = fileURLToPath(
    new URL("./fixtures/app.css", import.meta.url),
  );
  const { code } = await bundleAsync({
    filename,
    targets,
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

  it("follows the system scheme when the build lowers light-dark()", async () => {
    // Chrome 111 is Vite's default target and has no light-dark().
    const css = await themeCss({ chrome: 111 << 16 });
    const browser = await chromium.launch();
    try {
      const surface = async (colorScheme: "light" | "dark") => {
        const page = await browser.newPage({ colorScheme });
        await page.setContent(`<style>${css}</style><body>text</body>`);
        return page.evaluate(
          () => getComputedStyle(document.body).backgroundColor,
        );
      };
      expect(await surface("dark")).not.toBe(await surface("light"));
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

  it("raises quiet text and borders for a reader who asks for contrast", async () => {
    const css = await themeCss();
    const browser = await chromium.launch();
    try {
      const page = await browser.newPage();
      await page.setContent(
        `<style>${css}
        @layer rising-brand { :root { --border: #eee; --fg-subtle: #999 } }</style>
        <p style="color:var(--fg-subtle);border:1px solid var(--border)">text</p>`,
      );
      const look = () =>
        page.evaluate(() => {
          const context = document.createElement("canvas").getContext("2d")!;
          const grey = (color: string) => {
            context.fillStyle = color;
            context.fillRect(0, 0, 1, 1);
            return context.getImageData(0, 0, 1, 1).data[0]!;
          };
          const style = getComputedStyle(document.querySelector("p")!);
          return {
            text: grey(style.color),
            border: grey(style.borderTopColor),
          };
        });

      expect(await look()).toEqual({ text: 0x99, border: 0xee });
      await page.emulateMedia({ contrast: "more" });
      const raised = await look();
      // 7:1 for text and 3:1 for an edge, on the white page.
      expect(raised.text).toBeLessThanOrEqual(0x59);
      expect(raised.border).toBeLessThanOrEqual(0x94);
    } finally {
      await browser.close();
    }
  });
});

describe("a native field", () => {
  it("turns to the error colour once the reader leaves it wrong", async () => {
    const css = await themeCss();
    const browser = await chromium.launch();
    try {
      const page = await browser.newPage({ reducedMotion: "reduce" });
      const fields = `
        <input data-slot="input" type="email">
        <div data-slot="input-group"><input data-slot="input" type="email"></div>`;
      await page.setContent(
        `<style>${css}</style>
        <i style="color:var(--danger)"></i>
        <form>${fields}</form><form novalidate>${fields}</form>`,
      );
      const wrong = () =>
        page.evaluate(() => {
          const danger = getComputedStyle(document.querySelector("i")!).color;
          return [...document.querySelectorAll("form > *")].map(
            (el) => getComputedStyle(el).borderTopColor === danger,
          );
        });

      const inputs = await page.locator("input").all();
      await inputs[0]!.focus();
      await page.keyboard.type("ada@");
      expect(await wrong()).toEqual([false, false, false, false]);

      for (const input of inputs) {
        // oxlint-disable-next-line no-await-in-loop -- one keyboard
        await input.focus();
        // oxlint-disable-next-line no-await-in-loop
        await page.keyboard.type("ada@");
      }
      await page.keyboard.press("Tab");
      expect(await wrong()).toEqual([true, true, false, false]);
    } finally {
      await browser.close();
    }
  });
});
