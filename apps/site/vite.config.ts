import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

import solid from "@solidjs/vite-plugin";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig, type HtmlTagDescriptor, type Plugin } from "vite";

import { shellPrePaint } from "../../packages/theme/src/shell.ts";
import { docInputs, docs } from "./plugins/docs.ts";
import { CONTEXTS, THEMES } from "./src/shell/nav.ts";

// The experiment pages, each with its own index.html under /<name>/. The docs
// plugin generates the docs pages.
const pages = ["hand", "fluid", "shot", "react", "solid", "svelte", "vue"];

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

// The docs pages take the size context from ?context= or the header select.
// Example pages keep the context their markup sets: the site-shell example is
// a site page by definition.
const contextPrePaint = `(() => {
  const contexts = ${JSON.stringify(CONTEXTS)};
  try {
    const asked = new URLSearchParams(location.search).get("context");
    const saved = localStorage.getItem("context");
    const context = contexts.includes(asked) ? asked : contexts.includes(saved) ? saved : null;
    if (context) document.documentElement.dataset.context = context;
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
        const bundle = Object.keys(ctx.bundle ?? {});
        const prePaint =
          themePrePaint +
          (ctx.path.startsWith("/examples/") ? shellPrePaint : contextPrePaint);
        const tags: HtmlTagDescriptor[] = [
          { tag: "script", children: prePaint, injectTo: "head" },
        ];
        const fonts = bundle.filter((f) => PRELOAD.test(f));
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
    docs(),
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
        ...Object.fromEntries(
          pages.map((p) => [p, resolve(import.meta.dirname, p, "index.html")]),
        ),
        ...docInputs,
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
