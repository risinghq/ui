import {
  LineCurve3,
  Matrix4,
  Raycaster,
  Vector3,
  Texture,
  DataTexture,
} from "three";
import { expect, test } from "vitest";

import {
  box,
  model,
  paths,
  place,
  RibbonGeometry,
  rods,
  solids,
  surface,
  sweep,
} from "../src/space.ts";

test("a finished box releases its generated maps and leaves shared artwork alive", () => {
  const artwork = new Texture();
  const finish = surface("laminate", {
    map: artwork,
    detail: { pattern: "grain", repeat: [3, 2] },
  });
  const part = box([1, 1, 1], finish);
  expect(part.material).toBe(finish);
  expect(finish.bumpMap).toBeInstanceOf(DataTexture);
  expect(finish.bumpMap?.repeat.toArray()).toEqual([3, 2]);
  expect(finish.roughnessMap).toBe(finish.bumpMap);

  const released: Texture[] = [];
  for (const map of [artwork, finish.bumpMap!]) {
    map.addEventListener("dispose", () => released.push(map));
  }
  part.material.dispose();
  expect(released).toEqual([finish.bumpMap]);
});

test("a brushed surface reproduces a seed without replacing custom normals", () => {
  const normalMap = new Texture();
  function samples(seed: number) {
    const finish = surface("steel", {
      normalMap,
      detail: { pattern: "brush", seed },
    });
    expect(finish.normalMap).toBe(normalMap);
    expect(finish.bumpMap).toBeNull();
    const texture = finish.roughnessMap as DataTexture;
    return Array.from(texture.image.data!.slice(0, 32));
  }
  expect(samples(7)).toEqual(samples(7));
  expect(samples(7)).not.toEqual(samples(8));
});

test("a moving ribbon keeps its width and vertex buffer", () => {
  const ribbon = new RibbonGeometry(0.25, 8);
  const buffer = ribbon.getAttribute("position").array;
  for (const end of [new Vector3(0, 3, 0), new Vector3(2, 1, 1)]) {
    ribbon.follow(new LineCurve3(new Vector3(), end));
    const positions = ribbon.getAttribute("position");
    expect(positions.array).toBe(buffer);
    for (let i = 0; i < positions.count; i += 2) {
      const left = new Vector3().fromBufferAttribute(positions, i);
      const right = new Vector3().fromBufferAttribute(positions, i + 1);
      expect(left.distanceTo(right)).toBeCloseTo(0.25);
    }
  }
});

test("a swept branch bends and tapers without joining the next branch", () => {
  const branch = [
    { center: new Vector3(), radius: 1 },
    { center: new Vector3(0, 2, 0), radius: 0.5 },
    { center: new Vector3(2, 2, 0), radius: 0.1 },
  ];
  const geometry = sweep([branch, branch], 8);
  const positions = geometry.getAttribute("position");
  for (let i = 0; i < positions.count; i++) {
    const section = branch[Math.floor(i / 9) % 3]!;
    const point = new Vector3().fromBufferAttribute(positions, i);
    expect(point.distanceTo(section.center)).toBeCloseTo(section.radius);
  }
  expect(geometry.index?.count).toBe(2 * 2 * 8 * 6);
});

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
  const hit = ray.intersectObject(boxes)[0]!;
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
