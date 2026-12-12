import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { createServer, type Plugin, type ViteDevServer } from "vite";

import {
  CONTEXTS,
  type Group,
  NAV,
  type Page,
  THEMES,
} from "../src/shell/nav.ts";

const SITE = resolve(import.meta.dirname, "..");
const DOCS = resolve(SITE, "docs");

type Entry = Page & { group: Group };

const ENTRIES: Entry[] = NAV.flatMap((group) =>
  group.pages.map((page) => ({ ...page, group })),
);

const fileOf = (href: string) => resolve(SITE, `.${href}`, "index.html");

// The build inputs: one per page, named for its path.
export const docInputs = Object.fromEntries(
  ENTRIES.map((e) => [e.href.slice(1, -1) || "index", fileOf(e.href)]),
);

const escape = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const text = (html: string) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&")
    .trim();

type Heading = { id: string; title: string; level: 2 | 3 };

// A section is a <section class="doc-section" id> led by its h2; an h3 with an
// id inside one is a subsection. Headings inside examples carry neither, so
// they stay out of the contents.
const HEADING =
  /<section class="doc-section" id="([\w-]+)">\s*<h2>([\s\S]*?)<\/h2>|<h3 id="([\w-]+)">([\s\S]*?)<\/h3>/g;

const DEMO_SLOT = /(<div class="demo-slot" data-demo="([\w-]+)">)<\/div>/g;

function headings(html: string): Heading[] {
  return [...html.matchAll(HEADING)].map((m) =>
    m[1]
      ? { id: m[1], title: text(m[2]), level: 2 }
      : { id: m[3], title: text(m[4]), level: 3 },
  );
}

// An overview takes its group's name as its heading.
const heading = (e: Entry) =>
  e.heading ?? (e.source.endsWith("/index") ? e.group.title : e.title);

const source = (e: Entry) =>
  readFileSync(resolve(DOCS, `${e.source}.html`), "utf8");

function children(e: Entry) {
  const items = e.group.pages
    .filter((p) => p.href !== e.href)
    .map(
      (p) =>
        `<li><a href="${p.href}"><strong>${escape(p.title)}</strong>${escape(p.description)}</a></li>`,
    );
  return `<ul class="cards">${items.join("")}</ul>`;
}

function render(e: Entry) {
  const { group } = e;
  const content = source(e).replace("<!--shell:children-->", children(e));
  // A page may write its own lead, with markup the description cannot hold.
  const lead = content.trimStart().startsWith('<p class="lead">')
    ? ""
    : `<p class="lead">${escape(e.description)}</p>`;
  const script = group.script
    ? `<script type="module" src="${group.script}"></script>`
    : "";
  const title = e.href === "/" ? heading(e) : `${heading(e)} · risinghq/ui`;
  return `<!doctype html>
<html lang="en" data-context="app">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light dark" />
    <title>${escape(title)}</title>
    <meta name="description" content="${escape(e.description)}" />
    <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'><rect x='1' y='1' width='14' height='14' rx='3' fill='%23222'/></svg>" />
    <link rel="stylesheet" href="${group.style ?? "/src/shell/shell.css"}" />
  </head>
  <body>
    <!--shell:header-->
    <div class="app">
      <!--shell:sidebar-->
      <main class="app-main">
        <div class="doc-page">
          <article class="doc">
            <p class="doc-group">${escape(group.title)}</p>
            <h1>${escape(heading(e))}</h1>
            ${lead}
            ${content}
            <!--shell:pager-->
          </article>
          <!--shell:toc-->
        </div>
      </main>
    </div>
    <script type="module" src="/src/shell/prefs.ts"></script>
    ${script}
  </body>
</html>`;
}

function sidebar(here: string) {
  const sections = NAV.map((group) => {
    const links = group.pages.map(
      (p) =>
        `<li><a href="${p.href}"${p.href === here ? ' aria-current="page"' : ""}>${escape(p.title)}</a></li>`,
    );
    return `<section><h2>${escape(group.title)}</h2><ul>${links.join("")}</ul></section>`;
  });
  return `<nav class="app-sidebar" aria-label="Contents">${sections.join("")}</nav>`;
}

function toc(html: string) {
  const list = headings(html);
  if (list.length < 2) return "";
  const items = list.map(
    (h) =>
      `<li${h.level === 3 ? ' data-level="3"' : ""}><a href="#${h.id}">${escape(h.title)}</a></li>`,
  );
  return `<nav class="doc-toc" aria-label="On this page"><p>On this page</p><ul>${items.join("")}</ul></nav>`;
}

function pager(here: string) {
  const i = ENTRIES.findIndex((e) => e.href === here);
  if (i < 0) return "";
  const link = (e: Entry | undefined, rel: "prev" | "next") =>
    e
      ? `<a href="${e.href}" rel="${rel}"><small>${rel === "prev" ? "Previous" : "Next"}</small>${escape(heading(e))}</a>`
      : "<span></span>";
  return `<nav class="doc-pager" aria-label="Pages">${link(ENTRIES[i - 1], "prev")}${link(ENTRIES[i + 1], "next")}</nav>`;
}

// Every page and section, for the search dialog. It is small enough to inline
// in each page, so search opens with no request.
function searchIndex() {
  const items = ENTRIES.flatMap((e) => [
    { title: heading(e), group: e.group.title, href: e.href },
    ...headings(source(e))
      .filter((h) => h.id !== "example")
      .map((h) => ({
        title: h.title,
        group: heading(e),
        href: `${e.href}#${h.id}`,
      })),
  ]);
  return JSON.stringify(items).replaceAll("<", "\\u003c");
}

// Every page in NAV is generated here from docs/<source>.html; its index.html
// exists only as a module id.
export function docs(): Plugin {
  const options = (values: string[]) =>
    values
      .map(
        (v) =>
          `<option value="${v}">${v === "app" ? "App" : v === "site" ? "Site" : v}</option>`,
      )
      .join("");
  const header = readFileSync(resolve(SITE, "src/shell/header.html"), "utf8")
    .replace("<!--themes-->", options(THEMES))
    .replace("<!--contexts-->", options(CONTEXTS))
    .replace(
      "<!--search-index-->",
      `<script type="application/json" id="search-index">${searchIndex()}</script>`,
    );
  const byFile = new Map(ENTRIES.map((e) => [fileOf(e.href), e]));
  const byHref = new Map(ENTRIES.map((e) => [e.href, e]));
  // Demos render through Vite's SSR loader: the dev server's own in dev, and
  // a server this plugin starts for the length of a build.
  let ssr: ViteDevServer | undefined;
  let owned = false;

  async function demos(html: string) {
    const slots = [...html.matchAll(DEMO_SLOT)];
    if (!slots.length) return html;
    const { renderDemo } = (await ssr!.ssrLoadModule(
      "/src/components/render.tsx",
    )) as { renderDemo: (slug: string) => string };
    return html.replace(
      DEMO_SLOT,
      (_, open: string, slug: string) => `${open}${renderDemo(slug)}</div>`,
    );
  }

  return {
    name: "docs",
    enforce: "pre",
    async buildStart() {
      if (ssr) return;
      ssr = await createServer({
        root: SITE,
        configFile: false,
        logLevel: "error",
        appType: "custom",
        server: { middlewareMode: true, hmr: false, ws: false },
      });
      owned = true;
    },
    async closeBundle() {
      if (owned) await ssr?.close();
    },
    resolveId(id) {
      return byFile.has(id) ? id : null;
    },
    load(id) {
      const e = byFile.get(id);
      return e ? render(e) : null;
    },
    configureServer(server) {
      ssr = server;
      server.middlewares.use(async (req, res, next) => {
        const path = req.url?.split("?")[0] ?? "";
        const e = byHref.get(path);
        if (!e) return next();
        const html = await server.transformIndexHtml(
          path,
          render(e),
          req.originalUrl,
        );
        res.setHeader("Content-Type", "text/html");
        res.end(html);
      });
    },
    transformIndexHtml: {
      order: "pre",
      async handler(page, ctx) {
        const here = ctx.path.replace(/index\.html$/, "");
        const html = await demos(page);
        return html
          .replace("<!--shell:header-->", header)
          .replace("<!--shell:sidebar-->", sidebar(here))
          .replace("<!--shell:toc-->", toc(html))
          .replace("<!--shell:pager-->", pager(here));
      },
    },
  };
}
