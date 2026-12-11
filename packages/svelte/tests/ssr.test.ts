import { render } from "svelte/server";
import { expect, test } from "vitest";

import { Ascii } from "../src/ascii.ts";
import { Fluid } from "../src/fluid.ts";

test("renders a bare canvas on the server, options kept off the DOM", () => {
  const { body } = render(Fluid, {
    props: {
      phrase: "Hello",
      wave: 0.2,
      class: "hero",
      "aria-label": "Fluid",
    },
  });
  // Svelte wraps components in hydration markers.
  expect(body.replaceAll(/<!--.*?-->/g, "")).toBe(
    '<canvas class="hero" aria-label="Fluid" data-scene="fluid"></canvas>',
  );
});

test("renders the ascii scene without opening its source", () => {
  const { body } = render(Ascii, {
    props: { source: "/hand.mp4", cols: 30, "aria-label": "Hand" },
  });
  expect(body.replaceAll(/<!--.*?-->/g, "")).toBe(
    '<canvas aria-label="Hand" data-scene="ascii"></canvas>',
  );
});
