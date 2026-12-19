import { defineConfig } from "tsdown";

// The build entries run in Node from a consumer's node_modules, where Node
// strips no types, so they ship as JavaScript. The rest of the kit ships as
// source for the consumer's bundler.
export default defineConfig({
  entry: {
    index: "packages/build/src/index.ts",
    vite: "packages/build/src/vite.ts",
    astro: "packages/build/src/astro.ts",
    cli: "packages/build/src/cli.ts",
  },
  outDir: "packages/build/dist",
  tsconfig: "packages/build/tsconfig.json",
  platform: "node",
  format: "esm",
  dts: true,
  clean: true,
});
