import { renderToString } from "react-dom/server";
import { expect, test } from "vitest";

import { Ascii } from "../src/ascii.tsx";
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

test("renders the ascii scene without opening its source", () => {
  const html = renderToString(
    <Ascii source="/hand.mp4" cols={30} aria-label="Hand" />,
  );
  expect(html).toBe('<canvas aria-label="Hand" data-scene="ascii"></canvas>');
});
