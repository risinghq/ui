import { renderToString } from "@solidjs/web";
import { expect, test } from "vitest";

import { Ink } from "../src/ink.tsx";

test("names the sheet and its buttons, in the caller's words", () => {
  const html = renderToString(() => (
    <Ink label="Working" labels={{ eraser: "Borrador" }} />
  ));
  expect(html).toMatch(/role="group"[^>]*aria-label="Working"/);
  expect(html).toMatch(/data-tool="eraser"[^>]*aria-label="Borrador"/);
  expect(html).toMatch(/data-action="undo"[^>]*aria-label="Undo"/);
});
