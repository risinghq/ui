import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import solid from "@astrojs/solid-js";
import svelte from "@astrojs/svelte";
import vue from "@astrojs/vue";
import { defineConfig } from "astro/config";

import { pageStyles } from "./src/build/page-styles.ts";

// Two JSX frameworks share the site, so each compiles only its own files.
// Compilers match absolute module ids; the island renderer matches the
// root-relative path, so React islands are listed both ways.
const under = (...paths: string[]) =>
  paths.map((p) => new URL(p, import.meta.url).pathname);
const REACT = [
  ...under("src/react/**", "../../packages/react/**"),
  "/src/react/**",
];
// ui-sdk ships Solid as JSX under its "solid" export condition, so the
// renderer compiles it for the server as well as the browser.
const SOLID = [
  ...under("src/solid/**", "examples/**", "../../packages/solid/**"),
  "**/@ui-sdk/solid/dist/solid/**",
];

// Pages that moved to another group. The old overview leads to the new one,
// and the last `moved` call for an overview wins.
const moved = (from: string, to: string, slugs: string[]) => ({
  [from]: to,
  ...Object.fromEntries(slugs.map((s) => [`${from}${s}/`, `${to}${s}/`])),
});

// `cap browser check --serve` picks a free port and passes it in PORT.
export default defineConfig({
  site: "https://ui.rising.sh",
  trailingSlash: "always",
  redirects: {
    ...moved("/layout/", "/patterns/", [
      "page-header",
      "section-header",
      "toolbar",
      "columns",
      "split",
      "bento",
      "card-grid",
      "site-shell",
      "app-frame",
    ]),
    ...moved("/blocks/", "/patterns/", [
      "dashboard",
      "settings",
      "list-detail",
      "landing",
    ]),
    ...moved("/elements/", "/components/", [
      "badge",
      "status",
      "card",
      "stat",
      "table",
      "empty",
      "snippet",
      "note",
      "breadcrumbs",
      "description-list",
      "list",
      "meter",
      "divider",
    ]),
    ...moved("/motifs/", "/effects/", ["word-rotator", "polaroids"]),
    ...moved("/motion/", "/effects/", [
      "reveal",
      "ascii",
      "dither",
      "fluid",
      "shot",
    ]),
    "/motion/": "/foundations/motion/",
    "/motion/enter-exit/": "/foundations/motion/#enter-and-exit",
    "/motion/stagger/": "/foundations/motion/#stagger",
    "/motion/view-transitions/": "/foundations/motion/#view-transitions",
    "/foundations/enter-exit/": "/foundations/motion/#enter-and-exit",
    "/foundations/stagger/": "/foundations/motion/#stagger",
    "/foundations/view-transitions/": "/foundations/motion/#view-transitions",
    "/foundations/theme/": "/theming/themes/",
    "/foundations/brand/": "/theming/brand/",
    "/theming/": "/theming/themes/",
    "/elements/loading/": "/components/skeleton/",
    "/components/loading/": "/components/skeleton/",
    "/components/overlays/": "/components/dialog/",
    "/scroll/": "/foundations/scrollbars/",
    "/scroll/scrollbars/": "/foundations/scrollbars/",
    "/scroll/scroll-area/": "/components/scroll-area/",
    "/scroll/carousel/": "/components/carousel/",
    "/scroll/sticky/": "/patterns/sticky/",
    "/scroll/progress/": "/effects/progress/",
    "/theme/": "/theming/themes/",
    "/fluid/": "/effects/fluid/#breakdown",
    "/hand/": "/effects/ascii/#breakdown",
    "/shot/": "/effects/shot/#breakdown",
    "/react/": "/frameworks/#react",
    "/solid/": "/frameworks/#solid",
    "/vue/": "/frameworks/#vue",
    "/svelte/": "/frameworks/#svelte",
  },
  integrations: [
    mdx(),
    react({ include: REACT }),
    solid({ include: SOLID }),
    vue(),
    svelte(),
    pageStyles(),
  ],
  // Code blocks take the theme's colours, not a highlighter's.
  markdown: { syntaxHighlight: false },
  server: {
    port: Number(process.env.PORT) || 5173,
  },
  vite: {
    server: { strictPort: !!process.env.PORT },
    // Node would load ui-sdk's browser build; Vite compiles its JSX instead.
    ssr: { noExternal: ["@ui-sdk/solid"] },
    // MapLibre is one 990 kB chunk that only the map part imports, on demand.
    build: { chunkSizeWarningLimit: 1000 },
  },
  devToolbar: { enabled: false },
});
