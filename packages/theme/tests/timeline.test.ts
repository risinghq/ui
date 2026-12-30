import { readFile } from "node:fs/promises";

import { transform } from "lightningcss";
import { chromium } from "playwright";
import { describe, expect, it } from "vitest";

const MARKUP = `
  <header class="ui-site-header" data-scroll="lift"></header>
  <div data-slot="scroll-progress"></div>
  <p id="reveal" data-reveal>One</p>
  <p data-reveal="words"><span id="word" data-word>One</span></p>
  <p id="scrub" data-scrub>One</p>`;

const TIMELINES = {
  ".ui-site-header": "rising-header-lift",
  '[data-slot="scroll-progress"]': "scroll-progress",
  "#reveal": "rising-reveal",
  "#word": "rising-reveal",
  "#scrub": "rising-scrub",
};

describe("scroll timelines", () => {
  it("survive the minifier an app builds with", async () => {
    const sheets = await Promise.all(
      ["layout", "scroll", "motion"].map((name) =>
        readFile(new URL(`../src/${name}.css`, import.meta.url)),
      ),
    );
    const css = transform({
      filename: "theme.css",
      code: Buffer.concat(sheets),
      minify: true,
    }).code.toString();
    const browser = await chromium.launch();
    try {
      const page = await browser.newPage({ reducedMotion: "no-preference" });
      await page.setContent(`<!doctype html><style>${css}</style>${MARKUP}`);
      const running = await page.evaluate(
        (selectors) =>
          selectors.map((sel) => {
            const [animation] = document.querySelector(sel)!.getAnimations();
            return [
              sel,
              (animation as CSSAnimation | undefined)?.animationName,
              animation?.timeline instanceof ScrollTimeline,
            ];
          }),
        Object.keys(TIMELINES),
      );
      expect(running).toEqual(
        Object.entries(TIMELINES).map(([sel, name]) => [sel, name, true]),
      );
    } finally {
      await browser.close();
    }
  });
});
