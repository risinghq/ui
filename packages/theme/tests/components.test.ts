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

  // A touch context also matches the kit's coarse-pointer rules.
  it.each([
    ["mouse", false],
    ["touch", true],
  ])("leaves a bare part alone with a %s", async (_, hasTouch) => {
    const css = await componentsCss();
    const markup = (bare: string) => `
      <div data-slot="accordion" ${bare}>
        <div data-slot="accordion-item" data-open ${bare}>
          <h3 data-slot="accordion-header" ${bare}>
            <button data-slot="accordion-trigger" data-open ${bare}>Q<svg></svg></button>
          </h3>
          <div data-slot="accordion-panel" ${bare}>A</div>
        </div>
        <button data-slot="accordion-trigger" data-disabled ${bare}>Q</button>
        <a data-slot="accordion-trigger" href="#x" ${bare}>Q</a>
        <div data-slot="accordion-panel" hidden="until-found" ${bare}>A</div>
      </div>
      <nav data-slot="navigation-menu" ${bare}>
        <ul data-slot="navigation-menu-list" data-orientation="vertical" ${bare}>
          <li data-slot="navigation-menu-item" ${bare}>
            <button data-slot="navigation-menu-trigger" data-open ${bare}>T<svg></svg></button>
          </li>
          <li><a data-slot="navigation-menu-link" href="#x" data-current ${bare}>L</a></li>
        </ul>
        <div data-slot="navigation-menu-viewport" data-starting-style ${bare}>
          <div data-slot="navigation-menu-content" data-motion="from-end" data-starting-style ${bare}>
            <ul><li><a data-slot="navigation-menu-link" href="#x" data-highlighted ${bare}><span>L</span><span>D</span></a></li></ul>
          </div>
        </div>
        <div data-slot="navigation-menu-content" popover="manual" ${bare}>P</div>
      </nav>
      <div data-slot="carousel" data-orientation="vertical" ${bare}>
        <button data-slot="carousel-previous" aria-label="P" data-disabled ${bare}></button>
        <div data-slot="carousel-viewport" ${bare}>
          <div data-slot="carousel-content" data-orientation="vertical" ${bare}>
            <div data-slot="carousel-item" data-active ${bare}>S</div>
          </div>
        </div>
        <div data-slot="carousel-viewport" data-transition="fade" ${bare}>
          <div data-slot="carousel-item" ${bare}>S</div>
        </div>
        <button data-slot="carousel-next" aria-label="N" ${bare}><svg></svg></button>
        <div data-slot="carousel-indicator-group" ${bare}>
          <button data-slot="carousel-indicator" data-selected ${bare}></button>
          <button data-slot="carousel-indicator" ${bare}></button>
        </div>
      </div>`;
    const browser = await chromium.launch();
    try {
      const page = await browser.newPage({ hasTouch, isMobile: hasTouch });
      const looks = async (sheet: string, bare: string) => {
        await page.setContent(`<style>${sheet}</style>${markup(bare)}`);
        await page.focus("button");
        return page.evaluate(() =>
          [...document.querySelectorAll("[data-slot], [data-slot] *")].flatMap(
            (el) =>
              ["", "::before", "::after"].map((pseudo) => {
                const computed = getComputedStyle(el, pseudo);
                return Object.fromEntries(
                  [...computed]
                    .filter((name) => !name.startsWith("--"))
                    .map((name) => [name, computed.getPropertyValue(name)]),
                );
              }),
          ),
        );
      };
      // The theme sets the page's color-scheme, which every element inherits.
      const scheme = ":root { color-scheme: light dark }";
      const untouched = await looks(scheme, "data-bare");
      expect(await looks(css, "data-bare")).toEqual(untouched);
      expect(await looks(css, "")).not.toEqual(untouched);
    } finally {
      await browser.close();
    }
  });
});
