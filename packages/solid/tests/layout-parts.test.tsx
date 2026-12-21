import { renderToString } from "@solidjs/web";
import { expect, test } from "vitest";

import { Board } from "../src/board.tsx";
import { ColorField } from "../src/color-field.tsx";
import { Resizable } from "../src/resizable.tsx";
import { Tree } from "../src/tree.tsx";

const columns = [
  { value: "todo", label: "To do" },
  { value: "done", label: "Done", limit: 1 },
];
const cards = [
  { value: "a", label: "Write", owner: "Ana" },
  { value: "b", label: "Print", owner: "Luis" },
];

test("a board draws each card in its column, and drops unknown ids", () => {
  const html = renderToString(() => (
    <Board
      label="Launch"
      columns={columns}
      cards={cards}
      defaultValue={{ todo: ["b", "gone"], done: ["a"] }}
    />
  ));
  expect(html.indexOf("Print")).toBeLessThan(html.indexOf("Done"));
  expect(html.indexOf("Write")).toBeGreaterThan(html.indexOf("Done"));
  expect(html.match(/role="option"/g)).toHaveLength(2);
});

test("a board draws the cards it is told to", () => {
  const html = renderToString(() => (
    <Board
      label="Launch"
      columns={columns}
      cards={cards}
      defaultValue={{ todo: ["a", "b"] }}
    >
      {(card) => card().owner}
    </Board>
  ));
  expect(html).toContain("Ana");
  expect(html).not.toContain("Write");
});

test("a color field submits its color once", () => {
  const html = renderToString(() => (
    <ColorField label="Accent" name="accent" defaultValue="#0f766e" />
  ));
  expect(html.match(/name="accent"/g)).toHaveLength(1);
  const ids = Array.from(html.matchAll(/ id="([^"]+)"/g), (match) => match[1]);
  expect(new Set(ids).size).toBe(ids.length);
  const control = html.match(/ for="([^"]+)"/)?.[1];
  expect(html.match(/<input[^>]*>/g)?.join()).toContain(`id="${control}"`);
});

test("a closed branch leaves its items out of reach", () => {
  const items = [
    { value: "src", label: "src", children: [{ value: "a", label: "a.ts" }] },
  ];
  const open = renderToString(() => (
    <Tree label="Files" items={items} defaultExpanded={["src"]} />
  ));
  expect(open).toMatch(/aria-expanded="true"/);
  expect(open).toContain("a.ts");
  expect(renderToString(() => <Tree label="Files" items={items} />)).toMatch(
    /aria-expanded="false"/,
  );
});

test("a handle sits between each pair of panels", () => {
  const html = renderToString(() => (
    <Resizable
      panels={["a", "b", "c"].map((value) => ({
        value,
        label: value,
        content: value,
      }))}
    />
  ));
  expect(html.match(/role="separator"/g)).toHaveLength(2);
});
