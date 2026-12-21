import type { FlowGraph } from "@risinghq/ui/flow";
import { renderToString } from "@solidjs/web";
import { expect, test } from "vitest";

import { Flow, FlowAdd, FlowCanvas, FlowTools } from "../src/flow.tsx";

const GRAPH: FlowGraph = {
  nodes: [
    { id: "build", label: "Build" },
    { id: "deploy", label: "Deploy" },
  ],
  edges: [{ id: "a", from: "build", to: "deploy" }],
};

const count = (html: string, slot: string) =>
  html.split(`data-slot="${slot}"`).length - 1;

test("the server sends every step and connection", () => {
  const el = () => <Flow label="Release" defaultValue={GRAPH} />;
  const html = renderToString(() => el());
  expect(count(html, "flow-node")).toBe(2);
  expect(count(html, "flow-edge")).toBe(1);
  expect(html).toContain("Build");
  expect(html).toContain('aria-label="Release"');
});

test("the button that adds a step says so, in the reader's words", () => {
  const el = (labels?: { add: string }) => (
    <Flow label="Release" defaultValue={GRAPH} labels={labels}>
      <FlowCanvas />
      <FlowTools>
        <FlowAdd />
      </FlowTools>
    </Flow>
  );
  const add = (html: string) =>
    /data-slot="flow-add"[^>]*>(.*?)<\/button>/s.exec(html)?.[1];
  expect(add(renderToString(() => el()))).toContain("Add");
  expect(add(renderToString(() => el({ add: "Agregar" })))).toContain(
    "Agregar",
  );
});

test("a readonly flow offers no way to edit", () => {
  const el = () => <Flow label="Release" defaultValue={GRAPH} readonly />;
  const html = renderToString(() => el());
  expect(count(html, "flow-node")).toBe(2);
  expect(html).not.toMatch(/aria-label="(Undo|Redo|Disconnect[^"]*)"/);
});
