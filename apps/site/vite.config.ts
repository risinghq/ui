import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import solid from "@solidjs/vite-plugin";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig, type Plugin } from "vite";

// Each experiment is its own page under /<name>/; the index lists them.
const pages = [
  "hand",
  "fluid",
  "shot",
  "components",
  "react",
  "solid",
  "svelte",
  "vue",
];

// The docs pages share one header and sidebar: a page writes <!--shell:header-->
// or <!--shell:sidebar--> and the build pastes the partial, marking the link
// to the page itself as current.
function shell(): Plugin {
  const partial = (name: string) =>
    readFileSync(
      resolve(import.meta.dirname, `src/shell/${name}.html`),
      "utf8",
    );
  return {
    name: "shell",
    transformIndexHtml(html, ctx) {
      const here = ctx.path.replace(/index\.html$/, "");
      return html.replace(/<!--shell:(header|sidebar)-->/g, (_, name: string) =>
        partial(name).replace(
          `<a href="${here}">`,
          `<a href="${here}" aria-current="page">`,
        ),
      );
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
