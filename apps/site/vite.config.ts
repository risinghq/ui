import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

import solid from "@solidjs/vite-plugin";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig, type HtmlTagDescriptor, type Plugin } from "vite";

import { shellPrePaint } from "../../packages/theme/src/shell.ts";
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
  "layout",
  "elements",
];

const EXAMPLES = resolve(import.meta.dirname, "examples");

// A full-page example is a folder under examples/ with its own index.html.
const framed = readdirSync(EXAMPLES, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name);

const escape = (s: string) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

// A page writes <!--example:NAME--> and gets a live preview over its source,
// both from one file. examples/NAME.html is markup placed in the page;
// examples/NAME/ is a full page shown in a fixed-height frame, with its
// app.tsx as the source.
function examples(): Plugin {
  const render = (name: string) => {
    const fragment = resolve(EXAMPLES, `${name}.html`);
    if (existsSync(fragment)) {
      const src = readFileSync(fragment, "utf8").trimEnd();
      return `<div class="example"><div class="preview">${src}</div><pre><code>${escape(src)}</code></pre></div>`;
    }
    if (framed.includes(name)) {
      const src = readFileSync(
        resolve(EXAMPLES, name, "app.tsx"),
        "utf8",
      ).trimEnd();
      return `<div class="example"><iframe class="preview" src="/examples/${name}/" title="${name} example" loading="lazy"></iframe><p class="example-bar"><span>app.tsx</span><a href="/examples/${name}/">Open full page</a></p><pre><code>${escape(src)}</code></pre></div>`;
    }
    throw new Error(`no example named ${name}`);
  };
  return {
    name: "examples",
    transformIndexHtml(html) {
      return html.replace(/<!--example:([\w-]+)-->/g, (_, name) =>
        render(name),
      );
    },
    handleHotUpdate({ file, server }) {
      if (file.startsWith(EXAMPLES)) server.ws.send({ type: "full-reload" });
    },
  };
}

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
// Examples share localStorage with the docs, so only example pages restore
// the shell state: the docs sidebar has no collapse button to undo it.
const themePrePaint = `(() => {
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

// Latin text in Geist and Geist Mono waits on one file each; preloading them
// starts the downloads with the HTML instead of after the CSS, so the swap
// from the fallback faces lands before the first paint on most connections.
// Every docs page sets inline code in running text, where a late mono swap
// rewraps the line.
const PRELOAD = /geist(-mono)?-latin-wght-normal-[\w-]+\.woff2$/;

function head(): Plugin {
  return {
    name: "head",
    transformIndexHtml: {
      order: "post",
      handler(html, ctx) {
        if (!html.includes("data-context=")) return html;
        const prePaint = ctx.path.startsWith("/examples/")
          ? themePrePaint + shellPrePaint
          : themePrePaint;
        const tags: HtmlTagDescriptor[] = [
          { tag: "script", children: prePaint, injectTo: "head" },
        ];
        const fonts = Object.keys(ctx.bundle ?? {}).filter((f) =>
          PRELOAD.test(f),
        );
        for (const font of fonts) {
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
    examples(),
    head(),
    svelte({ configFile: false }),
    // Solid compiles only its own files; React's JSX goes through Vite's
    // default transform.
    solid({
      include: ["src/solid/**", "examples/**", "../../packages/solid/**"],
    }),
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
        ...Object.fromEntries(
          framed.map((e) => [
            `examples/${e}`,
            resolve(EXAMPLES, e, "index.html"),
          ]),
        ),
      },
    },
  },
});
