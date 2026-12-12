import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import solid from "@astrojs/solid-js";
import svelte from "@astrojs/svelte";
import vue from "@astrojs/vue";
import { defineConfig } from "astro/config";

// Two JSX frameworks share the site, so each compiles only its own files.
// Compilers match absolute module ids; the island renderer matches the
// root-relative path, so React islands are listed both ways.
const under = (...paths: string[]) =>
  paths.map((p) => new URL(p, import.meta.url).pathname);
const REACT = [
  ...under("src/components/**", "src/react/**", "../../packages/react/**"),
  "/src/components/**",
  "/src/react/**",
];
const SOLID = under("src/solid/**", "examples/**", "../../packages/solid/**");

// `cap browser check --serve` picks a free port and passes it in PORT.
export default defineConfig({
  site: "https://ui.rising.sh",
  trailingSlash: "always",
  redirects: { "/effects/": "/motion/" },
  integrations: [
    mdx(),
    react({ include: REACT }),
    solid({ include: SOLID }),
    svelte(),
    vue(),
  ],
  // Code blocks take the theme's colours, not a highlighter's.
  markdown: { syntaxHighlight: false },
  server: {
    port: Number(process.env.PORT) || 5173,
  },
  vite: {
    server: { strictPort: !!process.env.PORT },
  },
  devToolbar: { enabled: false },
});
