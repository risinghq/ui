import { renderToString } from "@solidjs/web";
import { expect, test } from "vitest";

import { CardFan } from "../src/card-fan.tsx";

test("a card is a link when it leads somewhere, else a button, and is read once", () => {
  const html = renderToString(() => (
    <CardFan
      label="Photos"
      cards={[
        { label: "Meadow", content: () => <i />, href: "/meadow" },
        { label: "Lagoon", content: () => <i /> },
      ]}
    />
  ));
  expect(html).toMatch(/<a [^>]*aria-label="Meadow"[^>]*href="\/meadow"/);
  expect(html).toMatch(/<button [^>]*aria-label="Lagoon"/);
  expect(html).toMatch(/role="group"[^>]*aria-label="Photos"/);
  expect(html).toMatch(/card-fan-label"[^>]*aria-hidden="true"[^>]*>Meadow/);
});
