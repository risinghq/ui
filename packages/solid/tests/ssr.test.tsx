import { renderToString } from "@solidjs/web";
import { expect, test } from "vitest";

import { Fluid } from "../src/fluid.tsx";

test("renders a bare canvas on the server, options kept off the DOM", () => {
  const html = renderToString(() => (
    <Fluid phrase="Hello" wave={0.2} class="hero" aria-label="Fluid" />
  ));
  expect(html).toMatch(
    /^<canvas class="hero" aria-label="Fluid" data-scene="fluid"[^>]*><\/canvas>$/,
  );
});
