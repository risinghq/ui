import solid from "@solidjs/vite-plugin";
import { defineConfig } from "vitest/config";

import { vueFromSolid } from "./scripts/vue-from-solid/vite.ts";

export default defineConfig({
  plugins: [
    vueFromSolid(),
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
  // Solid compiler instead of loading as an external module.
  test: {
    environment: "node",
    server: { deps: { inline: [/@ui-sdk\/solid/] } },
    // The browser tests launch Chromium, and some bundle a script first, which
    // takes seconds on a loaded host.
    testTimeout: 15_000,
    hookTimeout: 30_000,
    expect: { poll: { timeout: 5_000 } },
  },
});
