// Every demo of the site, drawn by Solid and, translated, by Svelte.

import type { JSX } from "@solidjs/web";
import type { Component } from "svelte";
import { expect, test } from "vitest";

import { solid, svelte } from "./markup.ts";

const FROM = "../../../apps/site/src/solid/demos/";
const TO = "../../svelte/tests/demos/";

const drawn = import.meta.glob<{ default?: () => JSX.Element }>(
  "../../../apps/site/src/solid/demos/**/*.tsx",
);
const translated = import.meta.glob<{ default?: Component }>(
  "../../svelte/tests/demos/**/*.ts",
);

const names = Object.keys(drawn).map((path) => path.slice(FROM.length, -4));

test.each(names)("%s renders the same markup in Svelte", async (name) => {
  const [{ default: View }, { default: Twin }] = await Promise.all([
    drawn[`${FROM}${name}.tsx`]!(),
    translated[`${TO}${name}.ts`]!(),
  ]);
  // A file of parts for the demos beside it.
  if (!View) return;

  expect(await svelte(Twin!)).toBe(solid(() => <View />));
});
