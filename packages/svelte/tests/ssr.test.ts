import { render } from "svelte/server";
import { expect, test } from "vitest";

import { Ascii } from "../src/ascii.ts";
import { Fluid } from "../src/fluid.ts";
import { PolaroidStack, WordRotator } from "../src/motifs.ts";
import { Shot } from "../src/shot.ts";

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

test("renders the shot frame around its set, options kept off the DOM", () => {
  const { body } = render(Shot, {
    props: { speed: 8, aperture: 0, class: "hero", "aria-label": "Shot" },
  });
  expect(body.replaceAll(/<!--.*?-->/g, "")).toBe(
    '<div class="hero" aria-label="Shot" data-shot=""><div data-shot-set=""></div></div>',
  );
});

test("renders motifs with the hooks the theme and cores read", () => {
  const rotator = render(WordRotator, {
    props: { words: ["fast", "kind"] },
  }).body;
  const stack = render(PolaroidStack, {
    props: {
      label: "Trip",
      photos: [
        { src: "/a.jpg", alt: "A" },
        { src: "/b.jpg", alt: "B", tilt: 2 },
      ],
    },
  }).body;
  expect(rotator).toMatch(/data-slot="rotator-word" data-current[^>]*>fast</);
  expect(stack).toMatch(/--tilt: ?-7deg; ?--x: ?0rem; ?--y: ?0rem/);
  expect(stack).toMatch(/--tilt: ?2deg; ?--x: ?2\.5rem; ?--y: ?1\.1rem/);
  expect(stack).toMatch(/data-slot="polaroid-restack"[^>]*hidden/);
});
