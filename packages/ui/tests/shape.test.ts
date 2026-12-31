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
  curve,
  face,
  hull,
  lathe,
  model,
  place,
  plate,
  rounded,
  slide,
  turn,
} from "../src/space.ts";
import { partPages } from "./part-page.ts";

/** Positive only when every face winds outwards. */
function volume(geometry: BufferGeometry) {
  const position = geometry.getAttribute("position");
  const a = new Vector3();
  const b = new Vector3();
  const c = new Vector3();
  let total = 0;
  for (let i = 0; i < position.count; i += 3) {
    [a, b, c].forEach((corner, k) =>
      corner.fromBufferAttribute(position, i + k),
    );
    total += a.dot(b.cross(c)) / 6;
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

test("a hole goes through a plate and its printed face", () => {
  const card = rounded(2, 3, 0);
  const slot = rounded(1, 0.5, 0, [0, -1]);
  expect(volume(plate(card, 0.1, 0, [slot]))).toBeCloseTo(0.55);

  const print = face(card, [slot]);
  const normal = print.getAttribute("normal");
  const position = print.getAttribute("position");
  const uv = print.getAttribute("uv");
  expect(normal.getY(0)).toBeCloseTo(1);
  for (let i = 0; i < uv.count; i++) {
    expect(uv.getX(i)).toBeCloseTo(position.getX(i) / 2 + 0.5);
    expect(uv.getY(i)).toBeCloseTo(0.5 - position.getZ(i) / 3);
  }
});

test("a rounded outline stays in its box and refuses corners that overlap", () => {
  const outline = rounded(4, 2, 0.5, [1, 0]);
  const xs = outline.map(([x]) => x);
  expect([Math.min(...xs), Math.max(...xs)]).toEqual([-1, 3]);
  expect(() => rounded(4, 2, 1.5)).toThrow("radius");
});

test("a lathe turns an upward profile into a solid with crisp corners", () => {
  const drum = lathe(
    [
      [0, 0],
      [1, 0],
      [1, 2],
      [0, 2],
    ],
    96,
  );
  expect(volume(drum.toNonIndexed())).toBeCloseTo(2 * Math.PI, 1);

  const normal = drum.getAttribute("normal");
  const slants = Array.from({ length: normal.count }, (_, i) =>
    Math.abs(normal.getY(i)),
  );
  expect(slants.every((y) => y < 0.001 || y > 0.999)).toBe(true);
});

test("a curve passes through its ends and its middle point", () => {
  const line = curve(
    [
      [0, 0],
      [1, 2],
      [4, 0],
    ],
    8,
  );
  expect(line).toHaveLength(9);
  expect([line[0], line[4], line[8]]).toEqual([
    [0, 0],
    [1, 2],
    [4, 0],
  ]);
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
    const brushed = kit.surface("steel", { detail: { pattern: "brush" } });
    const lid = kit.box([1, 0.1, 1], brushed);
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
  const { metallicRoughnessTexture } =
    json.materials[
      json.meshes[json.nodes[names.indexOf("lid")].mesh].primitives[0].material
    ].pbrMetallicRoughness;
  expect(metallicRoughnessTexture).toBeDefined();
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

test("a resized view is drawn again before the reader sees it", async () => {
  const page = await open();
  const alpha = await page.evaluate(async () => {
    const { kit } = window as any;
    const canvas = document.body.appendChild(document.createElement("canvas"));
    canvas.style.cssText = "width: 200px; height: 200px";
    const view = kit.space(canvas);
    view.show(kit.model({ block: kit.box([1, 1, 1], "red") }));
    const twoFrames = (done: () => void) =>
      requestAnimationFrame(() => requestAnimationFrame(done));
    await new Promise<void>(twoFrames);

    canvas.style.width = "100px";
    // This observer runs after the view's own, in the same frame.
    return new Promise<number>((done) => {
      let calls = 0;
      new ResizeObserver(() => {
        if (canvas.clientWidth !== 100 || calls++) return;
        const gl = canvas.getContext("webgl2")!;
        const pixel = new Uint8Array(4);
        gl.readPixels(50, 100, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
        done(pixel[3]!);
      }).observe(canvas);
    });
  });
  expect(alpha).toBe(255);
  await page.close();
});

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
