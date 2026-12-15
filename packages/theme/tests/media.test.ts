import { readFile } from "node:fs/promises";

import { chromium } from "playwright";
import { describe, expect, it } from "vitest";

const MARKUP = `
  <div data-slot="video" id="ratio" style="width:400px">
    <video></video>
  </div>
  <div data-slot="video" id="natural" style="width:400px;aspect-ratio:auto">
    <video poster="data:image/svg+xml,${encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="100"/>',
    )}"></video>
  </div>`;

describe("media.css", () => {
  it("sizes a video box by its ratio, or by the clip when the ratio is auto", async () => {
    const css = await readFile(
      new URL("../src/media.css", import.meta.url),
      "utf8",
    );
    const browser = await chromium.launch();
    try {
      const page = await browser.newPage();
      await page.setContent(`<!doctype html><style>${css}</style>${MARKUP}`);
      const heights = (id: string) =>
        page.evaluate((sel) => {
          const root = document.querySelector<HTMLElement>(sel)!;
          const clip = root.querySelector("video")!;
          return [root.offsetHeight, clip.offsetHeight];
        }, `#${id}`);

      expect(await heights("ratio")).toEqual([225, 225]);
      await expect.poll(() => heights("natural")).toEqual([100, 100]);
    } finally {
      await browser.close();
    }
  });
});
