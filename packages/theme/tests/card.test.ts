import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { bundleAsync } from "lightningcss";
import { chromium, type Page } from "playwright";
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

const LONG = `curl https://api.example.com/v1/keys -H "Authorization: Bearer $TOKEN" -d name=deploy -d scope=write`;

let browser: Awaited<ReturnType<typeof chromium.launch>>;
let css: string;

beforeAll(async () => {
  [browser, css] = await Promise.all([chromium.launch(), themeCss()]);
});
afterAll(() => browser?.close());

async function open(width: number, body: string): Promise<Page> {
  const page = await browser.newPage({ viewport: { width, height: 800 } });
  await page.setContent(`<style>${css}</style>${body}`);
  return page;
}

describe("a card", () => {
  it.each([
    ["a block", `<main style="padding: 16px">CARD</main>`],
    [
      "a grid column",
      `<main style="display: grid; grid-template-columns: 1fr; padding: 16px">CARD</main>`,
    ],
  ])("scrolls a long code block inside itself in %s", async (_, shell) => {
    const page = await open(
      390,
      shell.replace(
        "CARD",
        `<article data-slot="card"><pre data-slot="code-block" tabindex="0"><code>${LONG}</code></pre></article>`,
      ),
    );
    try {
      const sizes = await page.evaluate(() => {
        const card = document.querySelector("[data-slot=card]")!;
        const pre = document.querySelector("pre")!;
        const root = document.documentElement;
        return {
          overflow: root.scrollWidth - root.clientWidth,
          cardEnd: root.clientWidth - card.getBoundingClientRect().right,
          scrolls: pre.scrollWidth > pre.clientWidth,
        };
      });
      expect(sizes.overflow).toBe(0);
      expect(sizes.cardEnd).toBe(16);
      expect(sizes.scrolls).toBe(true);
    } finally {
      await page.close();
    }
  });

  it("sets a chart's title on the line of a card title beside it", async () => {
    const page = await open(
      1000,
      `<main style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px">
        <article data-slot="card">
          <header data-slot="card-header"><h3 data-slot="card-title">Requests</h3></header>
        </article>
        <article data-slot="card">
          <figure data-slot="chart">
            <figcaption data-slot="chart-header"><p data-slot="chart-title">Latency</p></figcaption>
          </figure>
        </article>
      </main>`,
    );
    try {
      const boxes = await page.evaluate(() =>
        ["card-title", "chart-title"].map((slot) => {
          const box = document
            .querySelector(`[data-slot=${slot}]`)!
            .getBoundingClientRect();
          return { top: box.top, height: box.height };
        }),
      );
      expect(boxes[1]).toEqual(boxes[0]);
    } finally {
      await page.close();
    }
  });
});
