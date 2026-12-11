import { resolve } from "node:path";

import { defineConfig } from "vite";

// Each experiment is its own page under /<name>/; the index lists them.
const pages = ["hand", "fluid", "react"];

// `cap browser check --serve` picks a free port and passes it in PORT.
export default defineConfig({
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
