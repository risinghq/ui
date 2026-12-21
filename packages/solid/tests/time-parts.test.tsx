import { renderToString } from "@solidjs/web";
import { expect, test } from "vitest";

import { Stepper } from "../src/stepper.tsx";
import { Timeline } from "../src/timeline.tsx";
import { Waterfall } from "../src/waterfall.tsx";
import { WorldClock } from "../src/world-clock.tsx";

const steps = [
  { value: "file", title: "File", content: "Choose a file" },
  { value: "review", title: "Review", content: "Check it" },
];
const finish = <button type="submit">Import</button>;

test("the last step swaps Next for the finish element", () => {
  const first = renderToString(() => (
    <Stepper label="Import" steps={steps} finish={finish} />
  ));
  expect(first).toContain("Next");
  expect(first).not.toContain("Import</button>");
  const last = renderToString(() => (
    <Stepper
      label="Import"
      steps={steps}
      finish={finish}
      defaultValue="review"
    />
  ));
  expect(last).not.toContain("Next");
  expect(last).toContain("Import</button>");
});

test("a plain date prints in the timeline's language", () => {
  const html = renderToString(() => (
    <Timeline
      label="Hitos"
      language="es-PE"
      items={[{ title: "Inicio", date: "2026-08-05" }]}
    />
  ));
  expect(html).toMatch(/datetime="2026-08-05"/i);
  expect(html).toContain("ago");
});

test("a closed span leaves its children out", () => {
  const items = [
    {
      value: "a",
      label: "Build",
      start: 0,
      duration: 9,
      children: [{ value: "b", label: "Bundle", start: 1, duration: 4 }],
    },
  ];
  expect(
    renderToString(() => <Waterfall label="CI" items={items} />),
  ).not.toContain("Bundle");
  expect(
    renderToString(() => (
      <Waterfall label="CI" items={items} defaultExpanded={["a"]} />
    )),
  ).toContain("Bundle");
});

test("the server prints no time, which would not match the reader's", () => {
  const html = renderToString(() => (
    <WorldClock label="Offices" zones={[{ zone: "America/New_York" }]} />
  ));
  expect(html).toContain("New York");
  expect(html).toContain("--:--");
  expect(html).not.toContain("data-hand");
});
