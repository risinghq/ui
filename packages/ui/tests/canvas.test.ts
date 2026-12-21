import { expect, test } from "vitest";

import {
  type CanvasScene,
  type CanvasShape,
  duplicate,
  fontSize,
  fromPoints,
  resized,
  restack,
  shapePath,
  snapAngle,
  textBox,
} from "../src/canvas/scene.ts";

const box = (id: string, x = 0): CanvasShape => ({
  id,
  type: "rect",
  x,
  y: 0,
  width: 40,
  height: 20,
});

const scene: CanvasScene = { shapes: [box("a"), box("b", 60), box("c", 120)] };
const ids = (s: CanvasScene) => s.shapes.map((shape) => shape.id);

test("a pen stroke becomes a shape whose box holds every point", () => {
  const stroke = fromPoints([
    [30, 50],
    [10, 80],
    [50, 60],
  ]);
  expect(stroke).toMatchObject({ x: 10, y: 50, width: 40, height: 30 });
  expect(stroke.points).toEqual([
    [20, 0],
    [0, 30],
    [40, 10],
  ]);
});

test("Shift keeps a line on the nearest 45 degrees, at the same length", () => {
  expect(snapAngle([0, 0], [100, 8])).toEqual([100, 0]);
  expect(snapAngle([0, 0], [70, 72])).toEqual([71, 71]);
  expect(snapAngle([10, 10], [12, -90])).toEqual([10, -90]);
});

test("resizing a line stretches its points with the box", () => {
  const line: CanvasShape = {
    id: "l",
    type: "line",
    x: 0,
    y: 0,
    width: 100,
    height: 50,
    points: [
      [0, 0],
      [100, 50],
    ],
  };
  const wider = resized(line, { x: 10, y: 10, width: 200, height: 25 });
  expect(wider.points).toEqual([
    [0, 0],
    [200, 25],
  ]);
  expect(shapePath(wider)).toBe("M0,0L200,25");
});

test("an arrow draws its head at the last point", () => {
  const arrow: CanvasShape = {
    id: "a",
    type: "arrow",
    x: 0,
    y: 0,
    width: 100,
    height: 0,
    points: [
      [0, 0],
      [100, 0],
    ],
  };
  expect(shapePath(arrow)).toMatch(/^M0,0L100,0M[\d.]+,-?[\d.]+L100,0L/);
});

test("text set at a size fills its box back at that size", () => {
  const text = "Plan\nShip";
  const { width, height } = textBox(text, 24);
  const shape: CanvasShape = { ...box("t"), type: "text", text, width, height };
  expect(fontSize(shape)).toBeCloseTo(24, 0);
  expect(fontSize(shape, { ...shape, height: height * 2 })).toBeCloseTo(48, 0);
});

test("duplicating copies the shapes under free ids, offset from the originals", () => {
  const { scene: next, ids: copies } = duplicate(scene, ["a", "c"]);
  expect(copies).toEqual(["shape-4", "shape-5"]);
  expect(next.shapes.at(-2)).toMatchObject({ x: 16, y: 16, type: "rect" });
  expect(next.shapes.at(-1)).toMatchObject({ x: 136, y: 16 });
  expect(ids(scene)).toEqual(["a", "b", "c"]);
});

test("bringing to front or sending back keeps the picked shapes in order", () => {
  expect(ids(restack(scene, ["c", "a"], "front"))).toEqual(["b", "a", "c"]);
  expect(ids(restack(scene, ["c", "b"], "back"))).toEqual(["b", "c", "a"]);
});
