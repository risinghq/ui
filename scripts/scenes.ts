// Serves every test scene in every framework: a Vitest global setup.
//
// packages/solid/tests/scenes/button.tsx exports `Working`, which is the page
// /solid/button/Working. Vue and Svelte draw the Solid scenes, translated, and
// React has its own. A framework's scenes are one bundle, built the first time
// one of them is asked for, so a test pays for no build of its own.

import { readdirSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { join } from "node:path";

import solid from "@solidjs/vite-plugin";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { build, type PluginOption } from "vite";
import type { TestProject } from "vitest/node";

import { vueFromSolid } from "./vue-from-solid/vite.ts";

const PACKAGES = join(import.meta.dirname, "../packages");
const ENTRY = join(PACKAGES, "scenes-entry.js");

type Adapter = {
  plugins: () => PluginOption[];
  /** The scenes of a file, as a path from packages. */
  file: (name: string) => string;
  /** Draws `Scene` in `root`. */
  mount: string;
};

const ADAPTERS: Record<string, Adapter> = {
  react: {
    plugins: () => [],
    file: (name) => `react/tests/scenes/${name}.tsx`,
    mount: `
      import { createElement } from "react";
      import { createRoot } from "react-dom/client";
      const mount = () => createRoot(root).render(createElement(Scene));`,
  },
  solid: {
    plugins: () => [solid()],
    file: (name) => `solid/tests/scenes/${name}.tsx`,
    mount: `
      import { createComponent } from "solid-js";
      import { render } from "@solidjs/web";
      const mount = () => render(() => createComponent(Scene, {}), root);`,
  },
  svelte: {
    plugins: () => [svelte()],
    file: (name) => `svelte/tests/scenes/${name}.ts`,
    mount: `
      import { mount as start } from "svelte";
      const mount = () => start(Scene, { target: root });`,
  },
  vue: {
    plugins: () => [vueFromSolid()],
    file: (name) => `solid/tests/scenes/${name}.tsx?vue`,
    mount: `
      import { createApp } from "vue";
      const mount = () => createApp(Scene).mount(root);`,
  },
};

const names = readdirSync(join(PACKAGES, "solid/tests/scenes")).map((file) =>
  file.replace(/\.tsx$/, ""),
);

function entryOf({ file, mount }: Adapter): string {
  const imports = names.map(
    (name, at) =>
      `import * as scenes${at} from ${JSON.stringify(join(PACKAGES, file(name)))};`,
  );
  const table = names.map((name, at) => `${JSON.stringify(name)}: scenes${at}`);
  return `
    ${imports.join("\n")}
    const files = { ${table.join(", ")} };
    const [file, scene] = location.pathname.split("/").slice(2);
    const Scene = files[file][scene];
    const root = document.querySelector("#root");
    ${mount}
    mount();`;
}

type Files = { css: string; js: string };

async function bundle(adapter: Adapter): Promise<Files> {
  const out = await build({
    configFile: false,
    logLevel: "silent",
    plugins: [
      {
        name: "scenes",
        resolveId: (id) => (id === ENTRY ? ENTRY : undefined),
        load: (id) => (id === ENTRY ? entryOf(adapter) : undefined),
      },
      adapter.plugins(),
    ],
    define: {
      "process.env.NODE_ENV": '"development"',
      __VUE_OPTIONS_API__: "true",
      __VUE_PROD_DEVTOOLS__: "false",
      __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: "true",
    },
    build: {
      write: false,
      minify: false,
      lib: { entry: ENTRY, formats: ["iife"], name: "kit", fileName: "scenes" },
    },
  });
  const [result] = Array.isArray(out) ? out : [out];
  if (!result || !("output" in result)) throw new Error("no output");

  const sheets = result.output.filter((file) => file.type === "asset");
  return {
    css: sheets.map((file) => String(file.source)).join("\n"),
    js: result.output[0].code,
  };
}

const PAGE = `<!doctype html><html lang="en"><title>Scene</title>
<link rel="stylesheet" href="../scenes.css"><div id="root"></div>
<script src="../scenes.js"></script>`;

const TYPES = {
  css: "text/css",
  html: "text/html; charset=utf-8",
  js: "text/javascript",
};

export default async function setup(project: TestProject) {
  const bundles = new Map<string, Promise<Files>>();

  function filesOf(framework: string): Promise<Files> {
    const files = bundles.get(framework) ?? bundle(ADAPTERS[framework]!);
    bundles.set(framework, files);
    return files;
  }

  async function answer(path: string): Promise<[keyof typeof TYPES, string]> {
    const [, framework = "", name = ""] = path.split("/");
    if (!(framework in ADAPTERS)) return ["html", ""];
    // A page waits for its bundle, so that a failed build fails the page.
    const { css, js } = await filesOf(framework);
    if (name === "scenes.css") return ["css", css];
    if (name === "scenes.js") return ["js", js];
    return ["html", PAGE];
  }

  const server = createServer((request, response) => {
    answer(request.url ?? "/").then(
      ([type, body]) =>
        response.setHeader("content-type", TYPES[type]).end(body),
      (error: Error) => {
        response.writeHead(500).end(error.message);
      },
    );
  });
  await new Promise<void>((resolve) => {
    server.listen(0, "127.0.0.1", resolve);
  });

  const { port } = server.address() as AddressInfo;
  project.provide("scenes", `http://127.0.0.1:${port}`);
  return () => {
    server.closeAllConnections();
    server.close();
  };
}

declare module "vitest" {
  export interface ProvidedContext {
    /** Where the scenes are served. */
    scenes: string;
  }
}
