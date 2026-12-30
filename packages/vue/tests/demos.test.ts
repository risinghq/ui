// Every demo of the site, translated to Vue, comes to life on its server
// markup.

import { expect, test } from "vitest";
import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";

import { useBrowser } from "./browser.ts";
import { demos } from "./demos.ts";
import type * as Demos from "./demos.ts";

const open = useBrowser("demos.ts");

/** What ui-sdk advises about a demo, pictures and tiles nobody serves, a map
 * that has no size because the page has no stylesheet, and the speed the
 * graphics driver reports on a busy machine. */
const IS_EXPECTED =
  /^\[ui-sdk\]|^Failed to load resource|^Map cannot fit within canvas|GL Driver Message/;

test("each demo hydrates without a warning or an error", async () => {
  const page = await open(() => {});
  const problems: string[] = [];
  let current = "";
  const note = (text: string) => {
    if (!IS_EXPECTED.test(text)) problems.push(`${current}: ${text}`);
  };
  page.on("pageerror", (error) => note(error.message));
  page.on("console", (message) => {
    if (/warning|error/.test(message.type())) note(message.text());
  });

  for (const [name, demo] of Object.entries(demos)) {
    current = name;
    const html = await renderToString(createSSRApp(demo));
    await page.evaluate(
      async ([demoName, served]) => {
        const kit = window.kit as unknown as typeof Demos;
        kit.hydrate(demoName!, served!);
        await new Promise(requestAnimationFrame);
      },
      [name, html],
    );
  }

  expect(problems).toEqual([]);
}, 60_000);
