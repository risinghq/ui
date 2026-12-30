// Every demo of the site, drawn by Solid and, translated, by Vue.

import type { JSX } from "@solidjs/web";
import { expect, test } from "vitest";
import { h, type Component } from "vue";

import { solid, vue } from "./markup.ts";

const DEMOS = "../../../apps/site/src/solid/demos/";

const drawn = import.meta.glob<{ default?: () => JSX.Element }>(
  "../../../apps/site/src/solid/demos/**/*.tsx",
);
const translated = import.meta.glob<{ default?: Component }>(
  "../../../apps/site/src/solid/demos/**/*.tsx",
  { query: "?vue" },
);

/** The markup of one demo in each framework, or undefined for a file of parts
 * for the demos beside it. */
async function draw(name: string) {
  const [{ default: View }, { default: Twin }] = await Promise.all([
    drawn[DEMOS + name]!(),
    translated[DEMOS + name]!(),
  ]);
  if (!View) return undefined;
  return {
    inSolid: solid(() => <View />),
    inVue: await vue(() => h(Twin!)),
  };
}

const names = Object.keys(drawn).map((path) => path.slice(DEMOS.length));
test.each(names)("%s renders the same markup in Vue", async (name) => {
  const demo = await draw(name);
  expect(demo?.inVue).toBe(demo?.inSolid);
});
