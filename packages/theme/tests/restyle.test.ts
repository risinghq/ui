// A phone takes 100 ms to restyle a page of 1,500 elements. A rule such as
// `:has(> x) > *` makes Chrome do that for every element that comes or goes,
// anywhere on the page.

import { readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { bundleAsync } from "lightningcss";
import { chromium } from "playwright";
import { expect, it } from "vitest";

type TraceEvent = { name: string; args: { elementCount?: number } };

const SOURCES = fileURLToPath(new URL("../src/", import.meta.url));
const APP = fileURLToPath(new URL("./fixtures/app.css", import.meta.url));
const ELEMENTS = 600;

const require = createRequire(import.meta.url);

/** The theme with the sheet of every part. Tailwind's own needs its compiler. */
async function wholeKit(): Promise<string> {
  const parts = readdirSync(SOURCES)
    .filter((name) => name.endsWith(".css") && name !== "tailwind.css")
    .map((name) => join(SOURCES, name));
  const sheets = await Promise.all(
    [APP, ...parts].map((filename) =>
      bundleAsync({
        filename,
        resolver: {
          resolve: (specifier: string, from: string) =>
            specifier.startsWith(".")
              ? join(dirname(from), specifier)
              : require.resolve(specifier),
        },
      }),
    ),
  );
  return sheets.map(({ code }) => `<style>${code.toString()}</style>`).join("");
}

it("restyles a small part of the page when an element comes or goes", async () => {
  const css = await wholeKit();
  const browser = await chromium.launch();

  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 800 },
    });
    const text = "<p>text</p>".repeat(ELEMENTS);
    await page.setContent(
      `${css}<div class="ui-app"><main class="ui-app-main">${text}<div id="part"></div></main></div>`,
    );
    await page.evaluate(() => document.body.offsetWidth);

    const events: TraceEvent[] = [];
    const trace = await page.context().newCDPSession(page);
    trace.on("Tracing.dataCollected", ({ value }) =>
      events.push(...(value as unknown as TraceEvent[])),
    );
    const finished = new Promise((done) =>
      trace.once("Tracing.tracingComplete", done),
    );
    await trace.send("Tracing.start", {
      transferMode: "ReportEvents",
      traceConfig: { includedCategories: ["devtools.timeline"] },
    });
    await page.evaluate(() => {
      const letter = document.createElement("span");
      document.querySelector("#part")!.append(letter);
      void document.body.offsetWidth;
      letter.remove();
      void document.body.offsetWidth;
    });
    await trace.send("Tracing.end");
    await finished;

    const restyled = events
      .filter(({ name }) => name === "UpdateLayoutTree")
      .map(({ args }) => args.elementCount ?? 0);
    expect(restyled.length).toBeGreaterThan(0);
    expect(Math.max(...restyled)).toBeLessThan(ELEMENTS / 10);
  } finally {
    await browser.close();
  }
});
