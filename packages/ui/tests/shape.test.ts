import {
  AnimationMixer,
  Box3,
  Mesh,
  Vector3,
  type BufferGeometry,
} from "three";
import { expect, test } from "vitest";

import {
  box,
  clip,
  hull,
  model,
  place,
  plate,
  slide,
  turn,
} from "../src/space.ts";
import { partPages } from "./part-page.ts";

/** Positive only when every face winds outwards. */
function volume(geometry: BufferGeometry) {
  const { position } = geometry.attributes;
  const corners = [new Vector3(), new Vector3(), new Vector3()];
  let total = 0;
  for (let i = 0; i < position.count; i += 3) {
    corners.forEach((corner, k) => corner.fromBufferAttribute(position, i + k));
    total += corners[0].dot(corners[1].cross(corners[2])) / 6;
  }
  return total;
}

function size(geometry: BufferGeometry) {
  return new Box3().setFromObject(new Mesh(geometry)).getSize(new Vector3());
}

test("a hull is a closed solid through its stations", () => {
  const square: [number, number][] = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  const block = hull(
    [
      [0, 2, 1],
      [3, 2, 1],
    ],
    square,
  );
  expect(volume(block)).toBeCloseTo(6);
  expect(size(block).toArray()).toEqual([2, 1, 3]);
});

test("a hull refuses stations that would fold its skin", () => {
  expect(() => hull([[0, 1, 1]])).toThrow("two stations");
  expect(() =>
    hull([
      [1, 1, 1],
      [0, 1, 1],
    ]),
  ).toThrow("beyond");
});

test("a plate keeps its outline in x and z and grows by its bevel", () => {
  const outline: [number, number][] = [
    [0, 0],
    [0, 2],
    [4, 2],
    [4, 0],
  ];
  const [width, height, depth] = size(plate(outline, 0.5, 0.1)).toArray();
  expect(width).toBeCloseTo(4.2);
  expect(height).toBeCloseTo(0.7);
  expect(depth).toBeCloseTo(2.2);
});

test("a clip turns past half a circle and moves from the rest pose", () => {
  const wheel = place(box([1, 1, 1], "red"), [2, 0, 0], [0, 0, Math.PI / 2]);
  const car = model({ wheel });
  const spin = clip("Spin", [
    turn(wheel, "z", [
      [0, 0],
      [4, 360],
    ]),
    slide(wheel, [
      [0, [0, 0, 0]],
      [4, [0, 4, 0]],
    ]),
  ]);

  const mixer = new AnimationMixer(car);
  mixer.clipAction(spin).play();
  mixer.setTime(1);

  // A quarter turn more than the quarter turn it rests at.
  const spoke = new Vector3(1, 0, 0).applyQuaternion(wheel.quaternion);
  expect(spoke.x).toBeCloseTo(-1);
  expect(wheel.position.toArray()).toEqual([2, 1, 0]);
});

const open = partPages("space", "");

test("a GLB file holds the named parts and the motion between them", async () => {
  const page = await open();
  const bytes = await page.evaluate(async () => {
    const { kit } = window as any;
    const lid = kit.box([1, 0.1, 1], "red");
    const chest = kit.model({ base: kit.box([1, 1, 1], "red"), lid });
    const opening = kit.clip("Open", [
      kit.turn(lid, "x", [
        [0, 0],
        [1, 80],
      ]),
    ]);
    return Array.from(new Uint8Array(await kit.glb(chest, [opening])));
  });
  await page.close();

  const file = Buffer.from(bytes);
  expect(file.toString("latin1", 0, 4)).toBe("glTF");
  const json = JSON.parse(
    file.toString("utf8", 20, 20 + file.readUInt32LE(12)),
  );
  const names = json.nodes.map((node: { name?: string }) => node.name);
  expect(names).toEqual(expect.arrayContaining(["base", "lid"]));
  const [{ name, channels }] = json.animations;
  expect(name).toBe("Open");
  expect(names[channels[0].target.node]).toBe("lid");
});

/** Plays a 50 ms opening clip in a real view and returns the lid's turn once it rests. */
async function openedLid(page: Awaited<ReturnType<typeof open>>, wait: number) {
  return page.evaluate(async (settle) => {
    const { kit } = window as any;
    const canvas = document.body.appendChild(document.createElement("canvas"));
    const view = kit.space(canvas);
    const lid = kit.box([1, 0.1, 1], "red");
    view.show(kit.model({ lid }));

    const keys = [
      [0, 0],
      [0.05, 80],
    ];
    view.play(kit.clip("Open", [kit.turn(lid, "x", keys)]));
    await new Promise((done) => setTimeout(done, settle));
    const degrees = (lid.rotation.x * 180) / Math.PI;
    view.destroy();
    return degrees;
  }, wait);
}

test("a view plays a clip to its last pose and holds it", async () => {
  const page = await open();
  expect(await openedLid(page, 1000)).toBeCloseTo(80);
  await page.close();
});

test("a reader who asks for less motion gets the last pose at once", async () => {
  const page = await open((blank) =>
    blank.emulateMedia({ reducedMotion: "reduce" }),
  );
  expect(await openedLid(page, 0)).toBeCloseTo(80);
  await page.close();
});
