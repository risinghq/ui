// The same scene in React, Solid and Vue. Vue has no fixtures of its own: it
// draws Solid's, translated.

import { fileURLToPath } from "node:url";

import solid from "@solidjs/vite-plugin";
import { build } from "vite";

import { vueFromSolid } from "../../../scripts/vue-from-solid/vite.ts";

export type Framework = (typeof FRAMEWORKS)[number];
export type Files = { css: string; js: string };

export const FRAMEWORKS = ["react", "solid", "vue"] as const;

const PLUGINS = {
  react: () => [],
  solid: () => [solid()],
  vue: () => [vueFromSolid()],
};

function entryOf(framework: Framework, name: string): string {
  const owner = framework === "vue" ? "solid" : framework;
  const path = `../../${owner}/tests/fixtures/${name}.tsx`;
  const file = fileURLToPath(new URL(path, import.meta.url));
  return framework === "vue" ? `${file}?vue` : file;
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
