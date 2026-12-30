// Every demo of the site, translated to Svelte, comes to life on its server
// markup.

import { svelte } from "@sveltejs/vite-plugin-svelte";
import { render } from "svelte/server";
import { expect, test } from "vitest";

import { useBrowser } from "../../vue/tests/browser.ts";
import { demos } from "./demos.ts";
import type * as Demos from "./demos.ts";

const open = useBrowser("../../svelte/tests/demos.ts", { plugins: [svelte()] });

/** What ui-sdk advises about a demo, pictures and tiles nobody serves, a map
 * that has no size because the page has no stylesheet, and the graphics
 * driver's notes on speed. */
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
    const { body } = await render(demo);
    await page
      .evaluate(
        async ([demoName, served]) => {
          const kit = window.kit as unknown as typeof Demos;
          await kit.hydrate(demoName!, served!);
          await new Promise(requestAnimationFrame);
        },
        [name, body],
      )
      .catch((error: Error) => note(error.message));
  }

  expect(problems).toEqual([]);
}, 90_000);
