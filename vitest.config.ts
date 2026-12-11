import solid from "@solidjs/vite-plugin";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [
    svelte({ configFile: false }),
    solid({ include: ["packages/solid/**/*.tsx"] }),
  ],
  // An explicit node environment makes the Solid plugin resolve its server
  // builds; left unset, it adds the browser condition.
  test: { environment: "node" },
});
