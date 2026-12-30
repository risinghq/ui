// What a small app pays for the kit: the gzipped CSS and JS that Vite ships for
// a set of parts, in each framework, less what the bare framework costs.
//
//   node scripts/app-cost.ts [--json]
//
// "whole" is the documented install without the ./vite plugin, "trimmed" with
// it. A part imports its own styles, so both also hold what a part drags along.

import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

import solid from "@solidjs/vite-plugin";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { build, type PluginOption, type Rolldown } from "vite";

import { ui } from "../packages/build/src/vite.ts";

const ROOT = join(import.meta.dirname, "..");
const ROOM = join(ROOT, "node_modules/.app-cost");

const RUNTIMES = {
  solid: `export { render } from "@solidjs/web";`,
  react: `export { createRoot } from "react-dom/client";`,
  vue: `export { createApp } from "vue";`,
  svelte: `export { mount } from "svelte";`,
};
type Framework = keyof typeof RUNTIMES;

/** What turns each framework's source into JavaScript. */
const COMPILERS: Record<Framework, () => PluginOption[]> = {
  solid: () => [solid()],
  react: () => [],
  vue: () => [],
  svelte: () => [svelte()],
};

const APPS: Record<string, Record<string, string[]>> = {
  button: { button: ["Button"] },
  form: {
    button: ["Button"],
    checkbox: ["Checkbox"],
    field: ["TextField"],
    select: ["Select"],
  },
  admin: {
    button: ["Button"],
    checkbox: ["Checkbox"],
    "data-table": ["DataTable"],
    disclosure: ["Tabs"],
    elements: ["Badge", "Card", "EmptyState", "Stat"],
    field: ["TextField"],
    menu: ["Menu"],
    dialog: ["Dialog"],
    toast: ["Toaster"],
    select: ["Select"],
  },
};

type Size = { css: number; js: number };

function entryOf(framework: Framework, parts: Record<string, string[]>) {
  const lines = Object.entries(parts).map(
    ([file, names]) =>
      `export { ${names.join(", ")} } from "@risinghq/ui/${framework}/${file}";`,
  );
  return [`import "./app.css";`, RUNTIMES[framework], ...lines].join("\n");
}

async function sizeOf(name: string, entry: string, plugins: PluginOption[]) {
  const file = join(ROOM, `${name}.ts`);
  writeFileSync(file, entry);

  const out = await build({
    root: ROOM,
    configFile: false,
    logLevel: "silent",
    plugins,
    define: { "process.env.NODE_ENV": '"production"' },
    build: {
      write: false,
      rolldownOptions: { input: file, preserveEntrySignatures: "strict" },
    },
  });

  const size: Size = { css: 0, js: 0 };
  for (const { output } of [out].flat() as Rolldown.RolldownOutput[]) {
    for (const item of output) {
      const kind = item.fileName.endsWith(".css") ? "css" : "js";
      const body = item.type === "chunk" ? item.code : item.source;
      size[kind] += gzipSync(body).length;
    }
  }
  return size;
}

async function costOf(framework: Framework) {
  const compiler = COMPILERS[framework];
  const bare = await sizeOf(
    `${framework}-bare`,
    RUNTIMES[framework],
    compiler(),
  );

  const rows = Object.entries(APPS).map(async ([app, parts]) => {
    const entry = entryOf(framework, parts);
    const [whole, trimmed] = await Promise.all([
      sizeOf(`${framework}-${app}`, entry, compiler()),
      sizeOf(`${framework}-${app}-ui`, entry, [...compiler(), ui()]),
    ]);
    return {
      framework,
      app,
      cssWhole: whole.css,
      cssTrimmed: trimmed.css,
      js: trimmed.js - bare.js,
    };
  });
  return Promise.all(rows);
}

export async function appCosts() {
  mkdirSync(ROOM, { recursive: true });
  writeFileSync(join(ROOM, "app.css"), `@import "@risinghq/ui/theme.css";\n`);

  const frameworks = Object.keys(RUNTIMES) as Framework[];
  const costs = (await Promise.all(frameworks.map(costOf))).flat();
  rmSync(ROOM, { recursive: true });
  return costs;
}

if (import.meta.main) {
  const costs = await appCosts();
  if (process.argv.includes("--json")) console.log(JSON.stringify(costs));
  else console.table(costs);
}
