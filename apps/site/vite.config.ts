import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import solid from "@solidjs/vite-plugin";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig, type Plugin } from "vite";

import { NAV, THEMES } from "./src/shell/nav.ts";

// Each experiment is its own page under /<name>/; the index lists them.
const pages = [
  "hand",
  "fluid",
  "shot",
  "components",
  "installation",
  "theme",
  "effects",
  "frameworks",
  "react",
  "solid",
  "svelte",
  "vue",
];

// The docs pages share one header and sidebar: a page writes <!--shell:header-->
// or <!--shell:sidebar-->. The header partial gets the theme options, and the
// sidebar is built from NAV with the page being built marked as current.
function shell(): Plugin {
  const header = readFileSync(
    resolve(import.meta.dirname, "src/shell/header.html"),
    "utf8",
  ).replace(
    "<!--themes-->",
    THEMES.map((t) => `<option value="${t}">${t}</option>`).join(""),
  );
  const sidebar = (here: string) =>
    `<nav class="app-sidebar" aria-label="Contents">${NAV.map(
      (group) =>
        `<section><h2>${group.title}</h2><ul>${group.pages
          .map(
            (p) =>
              `<li><a href="${p.href}"${p.href === here ? ' aria-current="page"' : ""}>${p.title}</a></li>`,
          )
          .join("")}</ul></section>`,
    ).join("")}</nav>`;
  return {
    name: "shell",
    transformIndexHtml(html, ctx) {
      const here = ctx.path.replace(/index\.html$/, "");
      return html
        .replace("<!--shell:header-->", header)
        .replace("<!--shell:sidebar-->", sidebar(here));
    },
  };
}

// `cap browser check --serve` picks a free port and passes it in PORT.
export default defineConfig({
  plugins: [
    shell(),
    svelte({ configFile: false }),
    // Solid compiles only its own files; React's JSX goes through Vite's
    // default transform.
    solid({ include: ["src/solid/**", "../../packages/solid/**"] }),
  ],
  server: {
    port: Number(process.env.PORT) || 5173,
    strictPort: !!process.env.PORT,
  },
  build: {
    rolldownOptions: {
      input: {
        index: resolve(import.meta.dirname, "index.html"),
        ...Object.fromEntries(
          pages.map((p) => [p, resolve(import.meta.dirname, p, "index.html")]),
        ),
      },
    },
  },
});
