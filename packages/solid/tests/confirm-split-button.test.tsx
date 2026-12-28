import { renderToString } from "@solidjs/web";
import { expect, test } from "vitest";

import { ConfirmSplitButton } from "../src/confirm-split-button.tsx";

test("at rest only the round button is in reach, under the name given", () => {
  const html = renderToString(() => (
    <ConfirmSplitButton label="Delete the draft" action={() => {}} />
  ));
  const button = (name: string) =>
    html.match(new RegExp(`<button[^>]*split-button-${name}[^>]*>`))![0];
  expect(button("trigger")).toMatch(/aria-label="Delete the draft"/);
  expect(button("trigger")).not.toMatch(/ inert/);
  expect(button("go")).toMatch(/ inert/);
  expect(button("cancel")).toMatch(/ inert/);
});
