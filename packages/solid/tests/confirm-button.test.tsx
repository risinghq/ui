import { renderToString } from "@solidjs/web";
import { expect, test } from "vitest";

import { ConfirmButton } from "../src/confirm-button.tsx";

const render = (options: { value: string; label: string }[]) =>
  renderToString(() => (
    <ConfirmButton
      label="Buy"
      choiceLabel="Pay with"
      options={options}
      defaultValue="home"
      confirmLabel="Pay"
      action={() => Promise.resolve()}
    />
  ));

const home = { value: "home", label: "Home" };

test("is one button before any script runs, and what it opens is inert", () => {
  const html = render([{ value: "work", label: "Work" }, home]);
  expect(html).toMatch(
    /<button [^>]*confirm-button-trigger[^>]*>Buy<\/button>/,
  );
  expect(html).toMatch(/<span [^>]*confirm-button-panel"[^>]* inert/);
  expect(html).toMatch(/<select [^>]*aria-label="Pay with"/);
  expect(html.match(/data-chosen/g)).toHaveLength(1);
  expect(html).toMatch(/data-chosen(="")?[^>]*>(<!--[^>]*-->)*<span[^>]*>Home/);
});

test("shows a single option with no list, for a screen reader too", () => {
  const html = render([home]);
  expect(html).not.toMatch(/<select/);
  expect(html).not.toMatch(/confirm-button-options"[^>]*aria-hidden/);
});
