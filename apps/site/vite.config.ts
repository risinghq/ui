import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import solid from "@solidjs/vite-plugin";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig, type HtmlTagDescriptor, type Plugin } from "vite";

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

// The saved theme and scheme go on <html> before the first paint, from a
// blocking script in <head>; a module script runs after paint, and the page
// would draw once in the default theme and then reflow in the saved one.
const prePaint = `(() => {
  const r = document.documentElement;
  const themes = ${JSON.stringify(THEMES)};
  try {
    const asked = new URLSearchParams(location.search).get("theme");
    const saved = localStorage.getItem("theme");
    const theme = themes.includes(asked) ? asked : themes.includes(saved) ? saved : "rising";
    if (theme !== "rising") r.dataset.theme = theme;
    const scheme = localStorage.getItem("scheme");
    if (scheme === "light" || scheme === "dark") r.dataset.scheme = scheme;
  } catch {}
})();`;

// Text set in Geist waits on one file; preloading it starts the download with
// the HTML instead of after the CSS, so the swap from the fallback face lands
// before the first paint on most connections.
const PRELOAD = /geist-latin-wght-normal-[\w-]+\.woff2$/;

function head(): Plugin {
  return {
    name: "head",
    transformIndexHtml: {
      order: "post",
      handler(html, ctx) {
        if (!html.includes('data-context="app"')) return html;
        const tags: HtmlTagDescriptor[] = [
          { tag: "script", children: prePaint, injectTo: "head" },
        ];
        const font = Object.keys(ctx.bundle ?? {}).find((f) => PRELOAD.test(f));
        if (font) {
          tags.push({
            tag: "link",
            attrs: {
              rel: "preload",
              href: `/${font}`,
              as: "font",
              type: "font/woff2",
              crossorigin: "",
            },
            injectTo: "head",
          });
        }
        return { html, tags };
      },
    },
  };
}

// `cap browser check --serve` picks a free port and passes it in PORT.
export default defineConfig({
  plugins: [
    shell(),
    head(),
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
