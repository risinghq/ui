import { Matrix4, Raycaster, Vector3 } from "three";
import { expect, test } from "vitest";

import { box, model, paths, place, rods, solids } from "../src/space.ts";

test("posing a subassembly keeps the child attachment in local coordinates", () => {
  const door = model({ handle: place(box([1, 1, 1], "blue"), [2, 0, 0]) });
  const cabinet = model({ door: place(door, [0, 3, 0], [0, 0, Math.PI / 2]) });
  cabinet.position.x = 4;

  const handle = cabinet.parts.door.parts.handle;
  expect(
    handle.getWorldPosition(new Vector3()).distanceTo(new Vector3(4, 5, 0)),
  ).toBeLessThan(0.00001);
  expect(handle.position.toArray()).toEqual([2, 0, 0]);
});

test("a tapered rod anchors its base and tip on a diagonal", () => {
  const rod = rods(
    [{ from: [2, 3, 0], to: [5, 7, 0], radius: 1, color: "red" }],
    0.25,
  );
  const transform = new Matrix4();
  rod.getMatrixAt(0, transform);

  const base = new Vector3(0, -0.5, 0).applyMatrix4(transform);
  const tip = new Vector3(0, 0.5, 0).applyMatrix4(transform);
  expect(base.distanceTo(new Vector3(2, 3, 0))).toBeLessThan(0.00001);
  expect(tip.distanceTo(new Vector3(5, 7, 0))).toBeLessThan(0.00001);
});

test("picking the nearer box preserves its record index", () => {
  const boxes = solids("box", [
    { at: [0, 0, 0], size: [1, 1, 1], color: "red" },
    { at: [0, 0, 4], size: [1, 1, 2], color: "blue" },
  ]);
  const ray = new Raycaster(new Vector3(0, 0, 10), new Vector3(0, 0, -1));
  const [hit] = ray.intersectObject(boxes);
  expect(hit.instanceId).toBe(1);
  expect(hit.distance).toBe(5);
});

test("a ray between disconnected paths hits no connecting edge", () => {
  const lines = paths(
    [
      [
        [-2, 0, 0],
        [-1, 0, 0],
      ],
      [
        [1, 0, 0],
        [2, 0, 0],
      ],
    ],
    "red",
  );
  const ray = new Raycaster(new Vector3(0, 0, 5), new Vector3(0, 0, -1));
  ray.params.Line.threshold = 0.1;
  expect(ray.intersectObject(lines)).toHaveLength(0);
  ray.ray.origin.x = 1.5;
  expect(ray.intersectObject(lines)).toHaveLength(1);
});
