import { availableParallelism } from "node:os";

import solid from "@solidjs/vite-plugin";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vitest/config";

import { vueFromSolid } from "./scripts/vue-from-solid/vite.ts";

export default defineConfig({
  plugins: [
    vueFromSolid(),
    svelte(),
    solid({
      include: [
        "packages/solid/**/*.tsx",
        "apps/site/src/solid/**/*.tsx",
        /@ui-sdk\/solid\/.+\.jsx$/,
      ],
    }),
  ],
  // An explicit node environment makes the Solid plugin resolve its server
  // builds; left unset, it adds the browser condition. @ui-sdk/solid ships
  // JSX under its "solid" condition, so it is inlined to pass through the
  // Solid compiler instead of loading as an external module. @ui-sdk/svelte
  // ships .svelte files, which Node cannot load either.
  test: {
    environment: "node",
    server: { deps: { inline: [/@ui-sdk\/(solid|svelte)/] } },
    // A worker keeps its modules and its Chromium from file to file. Loading
    // them again for each file took most of the processor time.
    isolate: false,
    globalSetup: ["./scripts/scenes.ts"],
    setupFiles: ["./scripts/keep-browser.ts"],
    // A Chromium keeps several cores busy, so more workers only make each
    // other's tests time out.
    maxWorkers: Math.min(availableParallelism(), 6),
    // Some browser tests bundle a script first, which takes seconds on a loaded
    // host.
    testTimeout: 15_000,
    hookTimeout: 30_000,
    expect: { poll: { timeout: 5_000 } },
  },
});
