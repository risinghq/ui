import { expect, test } from "vitest";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";

import { Fluid } from "../src/fluid.ts";

test("renders a bare canvas on the server, options kept off the DOM", async () => {
  const app = createSSRApp({
    render: () =>
      h(Fluid, {
        phrase: "Hello",
        wave: 0.2,
        pointer: false,
        class: "hero",
        "aria-label": "Fluid",
      }),
  });
  expect(await renderToString(app)).toBe(
    '<canvas data-scene="fluid" class="hero" aria-label="Fluid"></canvas>',
  );
});
