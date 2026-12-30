// The same scene in each framework. Vue has no fixtures of its own: it draws
// Solid's, translated.

import { fileURLToPath } from "node:url";

import solid from "@solidjs/vite-plugin";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { build } from "vite";

import { vueFromSolid } from "../../../scripts/vue-from-solid/vite.ts";

export type Framework = keyof typeof PLUGINS;
export type Files = { css: string; js: string };

const PLUGINS = {
  react: () => [],
  solid: () => [solid()],
  svelte: () => [svelte()],
  vue: () => [vueFromSolid()],
};

export const FRAMEWORKS = Object.keys(PLUGINS) as Framework[];

const FIXTURES: Record<Framework, (name: string) => string> = {
  react: (name) => `react/tests/fixtures/${name}.tsx`,
  solid: (name) => `solid/tests/fixtures/${name}.tsx`,
  svelte: (name) => `svelte/tests/fixtures/${name}.ts`,
  vue: (name) => `solid/tests/fixtures/${name}.tsx?vue`,
};

const PACKAGES = fileURLToPath(new URL("../../", import.meta.url));

const entryOf = (framework: Framework, name: string) =>
  PACKAGES + FIXTURES[framework](name);

/** The fixture in each of the frameworks. */
export async function bundles<Name extends Framework>(
  frameworks: readonly Name[],
  name: string,
): Promise<Record<Name, Files>> {
  const files = await Promise.all(
    frameworks.map(async (framework) => [
      framework,
      await bundle(framework, name),
    ]),
  );
  return Object.fromEntries(files);
}

/** The fixture `name` as one script and one sheet. */
export async function bundle(
  framework: Framework,
  name: string,
): Promise<Files> {
  const out = await build({
    configFile: false,
    logLevel: "silent",
    plugins: PLUGINS[framework](),
    define: {
      "process.env.NODE_ENV": '"development"',
      __VUE_OPTIONS_API__: "true",
      __VUE_PROD_DEVTOOLS__: "false",
      __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: "false",
    },
    build: {
      write: false,
      lib: {
        entry: entryOf(framework, name),
        formats: ["iife"],
        name: "kit",
        fileName: name,
      },
    },
  });
  const [result] = Array.isArray(out) ? out : [out];
  if (!("output" in result)) throw new Error("no output");

  const sheets = result.output.filter((file) => file.type === "asset");
  return {
    css: sheets.map((file) => String(file.source)).join(""),
    js: result.output[0].code,
  };
}
