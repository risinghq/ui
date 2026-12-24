import { renderToString } from "@solidjs/web";
import { expect, test } from "vitest";

import { Lanes, type Lane } from "../src/lanes.tsx";

const lanes: Lane[] = [
  {
    value: "1",
    label: "Room 1",
    items: [
      { value: "a", label: "Ana", start: 480, end: 540 },
      { value: "b", label: "Luis", start: 540, end: 600 },
    ],
  },
];

test("the present splits the running item and frees only what is ahead", () => {
  const html = renderToString(() => (
    <Lanes
      label="Rooms"
      lanes={lanes}
      start={420}
      end={720}
      now={570}
      free="Free"
    />
  ));
  expect(html.match(/data-state="[a-z]+"/g)).toEqual([
    'data-state="past"',
    'data-state="active"',
  ]);
  expect(html.match(/>Free</g)).toHaveLength(1);
  expect(html).toContain("10:00–12:00");
});

test("items are buttons only when a page listens to them", () => {
  const still = renderToString(() => (
    <Lanes label="Rooms" lanes={lanes} start={420} end={720} />
  ));
  const live = renderToString(() => (
    <Lanes
      label="Rooms"
      lanes={lanes}
      start={420}
      end={720}
      onSelect={() => {}}
    />
  ));
  expect(still).not.toContain("<button");
  expect(live.match(/<button/g)).toHaveLength(2);
});
