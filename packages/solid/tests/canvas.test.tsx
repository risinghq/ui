import type { CanvasScene } from "@risinghq/ui/canvas";
import { renderToString } from "@solidjs/web";
import { expect, test } from "vitest";

import {
  Canvas,
  CanvasActionList,
  CanvasActions,
  CanvasBoard,
  CanvasToolList,
  CanvasTools,
} from "../src/canvas.tsx";

const SCENE: CanvasScene = {
  shapes: [
    { id: "box", type: "rect", x: 0, y: 0, width: 120, height: 60 },
    {
      id: "note",
      type: "text",
      x: 0,
      y: 90,
      width: 96,
      height: 50,
      text: "Plan\nShip",
      color: "blue",
    },
  ],
};

const count = (html: string, slot: string) =>
  html.split(`data-slot="${slot}"`).length - 1;

test("the server sends every shape, and text line by line", () => {
  const html = renderToString(() => (
    <Canvas label="Sketch" defaultValue={SCENE} />
  ));
  expect(count(html, "canvas-shape")).toBe(2);
  expect(html).toMatch(/<tspan[^>]*>Plan<\/tspan><tspan[^>]*>Ship<\/tspan>/);
  expect(html).toContain('aria-label="Plan\nShip"');
  expect(html).toContain('data-color="blue"');
  expect(html).toMatch(/aria-label="Undo"/);
});

test("a readonly canvas offers only the select and hand tools", () => {
  const html = renderToString(() => (
    <Canvas label="Sketch" defaultValue={SCENE} readonly />
  ));
  expect(count(html, "canvas-tool")).toBe(2);
  expect(count(html, "canvas-color")).toBe(0);
  expect(html).not.toMatch(/aria-label="(Undo|Delete|Duplicate)"/);
});

test("tools limits the tool buttons to the ones named", () => {
  const html = renderToString(() => (
    <Canvas label="Signature" tools={["draw", "hand"]} defaultTool="draw" />
  ));
  expect(count(html, "canvas-tool")).toBe(2);
  expect(html).toMatch(/aria-label="Draw"/);
  expect(html).not.toMatch(/aria-label="Rectangle"/);
});

test("the default lists sit beside an app's own buttons", () => {
  const html = renderToString(() => (
    <Canvas label="Sketch" tools={["select", "hand"]} readonly>
      <CanvasBoard />
      <CanvasTools>
        <CanvasToolList />
        <button>Stamp</button>
      </CanvasTools>
      <CanvasActions>
        <CanvasActionList />
        <button>Share</button>
      </CanvasActions>
    </Canvas>
  ));
  expect(count(html, "canvas-tool")).toBe(2);
  expect(html).toMatch(/aria-label="Fit the drawing"/);
  expect(html).not.toMatch(/aria-label="Undo"/);
  expect(html).toMatch(/Stamp<\/button>/);
  expect(html).toMatch(/Share<\/button>/);
});
