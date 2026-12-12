import { expect, test } from "vitest";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";

import { Ascii } from "../src/ascii.ts";
import { Fluid } from "../src/fluid.ts";
import { PolaroidStack, WordRotator } from "../src/motifs.ts";
import { Shot } from "../src/shot.ts";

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

test("renders the ascii scene without opening its source", async () => {
  const app = createSSRApp({
    render: () =>
      h(Ascii, { source: "/hand.mp4", cols: 30, "aria-label": "Hand" }),
  });
  expect(await renderToString(app)).toBe(
    '<canvas data-scene="ascii" aria-label="Hand"></canvas>',
  );
});

test("renders the shot frame around its set, options kept off the DOM", async () => {
  const app = createSSRApp({
    render: () =>
      h(
        Shot,
        { speed: 8, aperture: 0, class: "hero", "aria-label": "Shot" },
        () => h("p", "set"),
      ),
  });
  expect(await renderToString(app)).toBe(
    '<div data-shot class="hero" aria-label="Shot"><div data-shot-set><p>set</p></div></div>',
  );
});

test("renders motifs with the hooks the theme and cores read", async () => {
  const app = createSSRApp({
    render: () => [
      h(WordRotator, { words: ["fast", "kind"] }),
      h(PolaroidStack, {
        label: "Trip",
        photos: [
          { src: "/a.jpg", alt: "A" },
          { src: "/b.jpg", alt: "B", tilt: 2 },
        ],
      }),
    ],
  });
  const html = await renderToString(app);
  expect(html).toMatch(/data-slot="rotator-word" data-current[^>]*>fast</);
  expect(html).toMatch(/--tilt: ?-7deg; ?--x: ?0rem; ?--y: ?0rem/);
  expect(html).toMatch(/--tilt: ?2deg; ?--x: ?2\.5rem; ?--y: ?1\.1rem/);
  expect(html).toMatch(/data-slot="polaroid-restack"[^>]*hidden/);
});
