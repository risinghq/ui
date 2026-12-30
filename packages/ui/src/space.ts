import {
  Box3,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Float32BufferAttribute,
  Group,
  HemisphereLight,
  InstancedMesh,
  Light,
  LineBasicMaterial,
  LineSegments,
  MeshLambertMaterial,
  type Material,
  Object3D,
  OrthographicCamera,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Raycaster,
  Scene,
  Sphere,
  SphereGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
  type AnimationClip,
  type ColorRepresentation,
  type Mesh,
} from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

import { play as playClip } from "./clip.ts";
import type { Lighting } from "./lighting.ts";

export { studio, daylight, type Lighting } from "./lighting.ts";
export { surface } from "./surface.ts";

export { clip, slide, turn } from "./clip.ts";
export { glb } from "./glb.ts";
export { box, drag, label, model, part, place } from "./model.ts";
export {
  curve,
  face,
  hull,
  lathe,
  plate,
  rounded,
  type Point,
  type Station,
} from "./shape.ts";
export { RibbonGeometry, sweep, type Section } from "./sweep.ts";

export type Position = [number, number, number];
export type Mark = { at: Position; color: ColorRepresentation };
export type Solid = Mark & { size: Position };
export type Segment = {
  from: Position;
  to: Position;
  radius: number;
  color: ColorRepresentation;
};

function instances<T extends { color: ColorRepresentation }>(
  geometry: BufferGeometry,
  items: T[],
  place: (object: Object3D, item: T) => void,
) {
  const mesh = new InstancedMesh(
    geometry,
    new MeshLambertMaterial(),
    items.length,
  );
  const object = new Object3D();
  const color = new Color();

  items.forEach((item, index) => {
    place(object, item);
    object.updateMatrix();
    mesh.setMatrixAt(index, object.matrix);
    mesh.setColorAt(index, color.set(item.color));
  });
  return mesh;
}

/** Sizes are full extents along x, y (up), z. Instance IDs follow input order. */
export function solids(shape: "box" | "sphere", items: Solid[]) {
  const geometry =
    shape === "box" ? new BoxGeometry() : new SphereGeometry(0.5, 12, 8);
  return instances(geometry, items, (object, item) => {
    object.position.set(...item.at);
    object.scale.set(...item.size);
  });
}

/** The tip radius is a fraction of the base radius. */
export function rods(items: Segment[], tip = 1) {
  const axis = new Vector3(0, 1, 0);
  const direction = new Vector3();
  const start = new Vector3();

  return instances(
    new CylinderGeometry(tip, 1, 1, 8),
    items,
    (object, item) => {
      start.set(...item.from);
      direction.set(...item.to).sub(start);
      object.position.copy(start).addScaledVector(direction, 0.5);
      object.scale.set(item.radius, direction.length(), item.radius);
      object.quaternion.setFromUnitVectors(axis, direction.normalize());
    },
  );
}

export function paths(lines: Position[][], color: ColorRepresentation) {
  const vertices: number[] = [];
  for (const line of lines) {
    for (let i = 1; i < line.length; i++)
      vertices.push(...line[i - 1], ...line[i]);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  return new LineSegments(geometry, new LineBasicMaterial({ color }));
}

/** Point size stays in screen pixels while zooming. */
export function cloud(items: Mark[], size: number, opacity = 1) {
  const positions = new Float32Array(items.length * 3);
  const colors = new Float32Array(items.length * 3);
  const color = new Color();
  items.forEach((item, index) => {
    positions.set(item.at, index * 3);
    color.set(item.color).toArray(colors, index * 3);
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setAttribute("color", new BufferAttribute(colors, 3));
  return new Points(
    geometry,
    new PointsMaterial({
      size,
      vertexColors: true,
      opacity,
      transparent: opacity < 1,
      depthWrite: opacity >= 1,
    }),
  );
}

function release(root: Group) {
  const materials = new Set<Material>();
  root.traverse((object) => {
    if (object instanceof InstancedMesh || object instanceof Light)
      object.dispose();
    if (!("geometry" in object)) return;
    const { geometry, material } = object as Mesh;
    geometry.dispose();
    for (const entry of [material].flat()) materials.add(entry);
  });
  for (const material of materials) material.dispose();
  root.clear();
}

/** The view owns the supplied groups and releases their geometry and materials on replacement. */
export function space(
  canvas: HTMLCanvasElement,
  options: { fov?: number; lighting?: "default" | "custom" | Lighting } = {},
) {
  const context = canvas.getContext("webgl2", { antialias: true, alpha: true });
  if (!context) return null;
  const renderer = new WebGLRenderer({ canvas, context, alpha: true });
  const scene = new Scene();
  const camera = options.fov
    ? new PerspectiveCamera(options.fov)
    : new OrthographicCamera();
  const controls = new OrbitControls(camera, canvas);
  const light = new DirectionalLight(0xfff4db, 2);
  light.position.set(-3, 6, 2);
  const setup = options.lighting ?? "default";
  const disposeLighting =
    typeof setup === "function" ? setup(scene, renderer) : undefined;
  if (setup === "default")
    scene.add(new HemisphereLight(0xffffff, 0xb6bdd6, 1.7), light);
  controls.maxPolarAngle = Math.PI / 2;
  controls.minZoom = 0.5;
  controls.maxZoom = 16;

  let content = new Group();
  let span = 1;
  let halt = () => {};

  let pending = 0;
  let onScreen = true;
  function paint() {
    pending = 0;
    renderer.render(scene, camera);
  }

  function render() {
    if (onScreen && !pending) pending = requestAnimationFrame(paint);
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    const unit = span / Math.min(width, height) / 2;
    if (camera instanceof PerspectiveCamera) {
      camera.aspect = width / height;
      camera.zoom = Math.min(1, camera.aspect);
    } else {
      camera.left = -width * unit;
      camera.right = width * unit;
      camera.top = height * unit;
      camera.bottom = -height * unit;
    }
    camera.updateProjectionMatrix();

    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(width, height, false);
    // Sizing clears the canvas, so waiting for the next frame would show it blank.
    cancelAnimationFrame(pending);
    paint();
  }

  /** Fit extent world units along the shorter canvas side. Direction points from target to eye. */
  function frame(extent: number, target: Position, direction: Position) {
    if (!(extent > 0 && Number.isFinite(extent)) || !Math.hypot(...direction))
      throw new RangeError(
        "Supply a positive extent and a nonzero camera direction",
      );

    span = extent;
    controls.target.set(...target);
    const distance =
      camera instanceof PerspectiveCamera
        ? span / (2 * Math.tan((camera.fov * Math.PI) / 360))
        : span * 2;
    camera.position
      .set(...direction)
      .setLength(distance)
      .add(controls.target);
    camera.far = distance + span * 4;
    camera.near = camera instanceof PerspectiveCamera ? distance / 1000 : 0;
    camera.zoom = 1;
    controls.update();
    resize();
  }

  /** Frame the shown model so it stays inside the canvas as it turns. The direction defaults to the current one. */
  function fit(
    direction: Position = camera.position
      .clone()
      .sub(controls.target)
      .toArray(),
  ) {
    const bounds = new Box3().setFromObject(content);
    const { center, radius } = bounds.getBoundingSphere(new Sphere());
    const lens =
      camera instanceof PerspectiveCamera
        ? Math.cos((camera.fov * Math.PI) / 360)
        : 1;
    frame((2 * radius) / lens, center.toArray(), direction);
  }

  function refreshShadows() {
    renderer.shadowMap.needsUpdate = true;
    render();
  }

  function show(group: Group) {
    if (group !== content) {
      halt();
      scene.remove(content);
      release(content);
      content = group;
      scene.add(content);
    }
    refreshShadows();
  }

  /** Runs a clip of the shown model. A reader who asks for less motion gets the last pose, or the first of a loop. */
  function play(motion: AnimationClip, { loop = false } = {}) {
    halt();
    halt = playClip(content, motion, loop, refreshShadows);
    return halt;
  }

  function pick(clientX: number, clientY: number) {
    const rect = canvas.getBoundingClientRect();
    const pointer = new Vector2(
      (2 * (clientX - rect.left)) / rect.width - 1,
      1 - (2 * (clientY - rect.top)) / rect.height,
    );
    const ray = new Raycaster();
    ray.setFromCamera(pointer, camera);
    return ray.intersectObject(content)[0];
  }

  function destroy() {
    halt();
    cancelAnimationFrame(pending);
    observer.disconnect();
    visibility.disconnect();
    controls.removeEventListener("change", render);
    controls.dispose();
    release(content);
    disposeLighting?.();
    renderer.dispose();
  }

  frame(2, [0, 0, 0], [0, 0, 1]);
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  const visibility = new IntersectionObserver((entries) => {
    onScreen = entries[entries.length - 1].isIntersecting;
    render();
  });
  visibility.observe(canvas);
  controls.addEventListener("change", render);

  return {
    show,
    play,
    refreshShadows,
    frame,
    fit,
    pick,
    render,
    destroy,
    camera,
    controls,
    scene,
    renderer,
  };
}
