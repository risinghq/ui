// Every demo of the site, drawn by Solid and, translated, by Vue.

import type { JSX } from "@solidjs/web";
import { expect, test } from "vitest";
import { h, type Component } from "vue";

import { solid, vue } from "./markup.ts";

const DEMOS = "../../../apps/site/src/solid/demos/";

/** Demos of the parts Vue builds on the browser's own controls, dialog and
 * popover, whose markup is therefore not Solid's. packages/vue/tests drives
 * those in a browser. */
const NATIVE =
  /^(checkbox|hover-card|pagination|popover|radio-group|segmented-control|switch|toast|tooltip)\/|^(accordion\/(basic|cards|multiple|parts)|burst\/basic|button\/pending|data-table\/(basic|open|sheet)|field\/(error|textarea)|flight\/basic|meter\/solid|number-roll\/basic|password-field\/basic|progress\/indeterminate|status-picker\/basic|toggle\/group|wall-calendar\/subscriptions)\.tsx$/;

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
const native = names.filter((name) => NATIVE.test(name));
const shared = names.filter((name) => !NATIVE.test(name));

test.each(shared)("%s renders the same markup in Vue", async (name) => {
  const demo = await draw(name);
  expect(demo?.inVue).toBe(demo?.inSolid);
});

test.each(native)("%s is native in Vue", async (name) => {
  const demo = await draw(name);
  expect(demo?.inVue).not.toBe(demo?.inSolid);
});
