import { resolve } from "node:path";

import solid from "@solidjs/vite-plugin";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";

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

// `cap browser check --serve` picks a free port and passes it in PORT.
export default defineConfig({
  plugins: [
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
