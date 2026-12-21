import { renderToString } from "@solidjs/web";
import { expect, test } from "vitest";

import { MapView } from "../src/map.tsx";

const shape = [
  { lat: 0, lng: 0 },
  { lat: 1, lng: 0 },
  { lat: 1, lng: 1 },
];

const States = () => (
  <MapView
    label="Offices"
    pins={[{ id: "lima", label: "Lima", detail: "Peru", lat: -12, lng: -77 }]}
    areas={[
      { id: "north", label: "North", shape },
      { id: "backdrop", shape },
    ]}
    defaultSelected="lima"
  />
);

test("the server sends the selectable places and the open popup", () => {
  const html = renderToString(() => <States />);
  expect(html).toContain('aria-label="Offices"');
  expect(html.match(/data-spot="[^"]*"/g)?.toSorted()).toEqual([
    'data-spot="lima"',
    'data-spot="north"',
  ]);
  expect(html).toMatch(/role="dialog"[^>]*aria-label="Lima"/);
  expect(html).toContain("Peru");
});
