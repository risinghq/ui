// Every demo of the site comes to life on its server markup.

import solid from "@solidjs/vite-plugin";
import { generateHydrationScript } from "@solidjs/web";
import { createServer } from "vite";
import { expect, test } from "vitest";

import { useBrowser } from "../../vue/tests/browser.ts";
import type * as Demos from "./demos.tsx";

// Markup to hydrate carries keys, which the other tests' markup goes without.
const plugins = () => [solid({ dev: true, solid: { hydratable: true } })];

const open = useBrowser("../../solid/tests/demos.tsx", { plugins: plugins() });

/** What ui-sdk advises about a demo, pictures and tiles nobody serves, a map
 * that has no size because the page has no stylesheet, and the graphics
 * driver's notes on speed. */
const IS_EXPECTED =
  /^\[ui-sdk\]|^Failed to load resource|^Map cannot fit within canvas|GL Driver Message/;

const hydrationScript = () =>
  generateHydrationScript().replaceAll(/^<script[^>]*>|<\/script>.*$/gs, "");

/** The markup of each demo by its name, as a server sends it. */
async function renderDemos(): Promise<[name: string, served: string][]> {
  const server = await createServer({
    configFile: false,
    logLevel: "error",
    plugins: plugins(),
    server: { middlewareMode: true, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
    ssr: { noExternal: [/^@ui-sdk\/solid/] },
  });
  try {
    const { serve } = (await server.ssrLoadModule(
      "/packages/solid/tests/demos.tsx",
    )) as typeof Demos;
    return serve();
  } finally {
    await server.close();
  }
}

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
  await page.addScriptTag({ content: hydrationScript() });

  async function hydrate(name: string, served: string) {
    current = name;
    try {
      await page.evaluate(
        async ([demo, html]) => {
          const kit = window.kit as unknown as typeof Demos;
          kit.hydrate(demo!, html!);
          await new Promise(requestAnimationFrame);
        },
        [name, served],
      );
    } catch (error) {
      note(String(error));
    }
  }

  // One page shows them in turn, so a problem carries the name of its demo.
  for (const [name, served] of await renderDemos())
    // oxlint-disable-next-line no-await-in-loop -- They take turns on the page.
    await hydrate(name, served);

  expect(problems).toEqual([]);
}, 60_000);
