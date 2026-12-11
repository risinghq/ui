import { renderToString } from "react-dom/server";
import { expect, test } from "vitest";

import { Fluid } from "../src/fluid.tsx";

// Runs in Node, where a module that reads window at import time would throw
// before the test starts.
test("renders a bare canvas on the server, options kept off the DOM", () => {
  const html = renderToString(
    <Fluid phrase="Hello" wave={0.2} className="hero" aria-label="Fluid" />,
  );
  expect(html).toBe(
    '<canvas class="hero" aria-label="Fluid" data-scene="fluid"></canvas>',
  );
});
