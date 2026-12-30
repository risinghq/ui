import {
  BoxGeometry,
  CanvasTexture,
  Group,
  Mesh,
  MeshLambertMaterial,
  Material,
  Plane,
  PlaneGeometry,
  Raycaster,
  SRGBColorSpace,
  Vector2,
  Vector3,
  type BufferGeometry,
  type Camera,
  type ColorRepresentation,
  type Object3D,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

import type { Position } from "./space.ts";

/** Children use local coordinates. The keys stay available for posing, and name the parts in a GLB file. */
export function model<T extends Record<string, Object3D>>(parts: T) {
  const group = Object.assign(new Group(), { parts });
  for (const [name, child] of Object.entries(parts)) child.name ||= name;
  group.add(...Object.values(parts));
  return group;
}

export function place<T extends Object3D>(
  object: T,
  at: Position,
  rotation: Position = [0, 0, 0],
) {
  object.position.set(...at);
  object.rotation.set(...rotation);
  return object;
}

export function box<T extends Material>(
  size: Position,
  material: T,
  radius?: number,
): Mesh<BoxGeometry, T>;
export function box(
  size: Position,
  color: ColorRepresentation,
  radius?: number,
): Mesh<BoxGeometry, MeshLambertMaterial>;
export function box(
  size: Position,
  color: ColorRepresentation | Material,
  radius = 0,
) {
  const geometry = radius
    ? new RoundedBoxGeometry(...size, 3, radius)
    : new BoxGeometry(...size);
  return part(
    geometry,
    color instanceof Material ? color : new MeshLambertMaterial({ color }),
  );
}

/** One solid of a model. It casts and takes shadows where the lighting has them. */
export function part<G extends BufferGeometry, M extends Material>(
  geometry: G,
  material: M,
) {
  const mesh = new Mesh(geometry, material);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

/** A canvas label occupies the positive z face. Redraw it by setting texture.needsUpdate. */
export function label(size: [number, number], canvas: HTMLCanvasElement) {
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  const material = new MeshLambertMaterial({ map: texture, transparent: true });
  material.addEventListener("dispose", () => texture.dispose());
  return new Mesh(new PlaneGeometry(...size), material);
}

/** Drag on the camera-facing plane through the grab point, preserving the pointer offset. */
export function drag(
  canvas: HTMLCanvasElement,
  camera: Camera,
  object: Object3D,
  change: (position: Vector3) => void,
  end: () => void,
) {
  const plane = new Plane();
  const offset = new Vector3();
  const point = new Vector3();
  const ray = new Raycaster();
  const pointer = new Vector2();
  let active: number | undefined;

  function aim(event: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    pointer.set(
      (2 * (event.clientX - rect.left)) / rect.width - 1,
      1 - (2 * (event.clientY - rect.top)) / rect.height,
    );
    ray.setFromCamera(pointer, camera);
  }

  function down(event: PointerEvent) {
    if (active !== undefined || event.button !== 0) return;
    aim(event);
    const hit = ray.intersectObject(object)[0];
    if (!hit) return;

    camera.getWorldDirection(plane.normal);
    plane.setFromNormalAndCoplanarPoint(plane.normal, hit.point);
    object.getWorldPosition(offset).sub(hit.point);
    active = event.pointerId;
    canvas.setPointerCapture(active);
    event.stopImmediatePropagation();
  }

  function move(event: PointerEvent) {
    if (event.pointerId !== active) return;
    aim(event);
    if (!ray.ray.intersectPlane(plane, point)) return;
    point.add(offset);
    object.parent?.worldToLocal(point);
    change(point);
  }

  function release(event: PointerEvent) {
    if (event.pointerId !== active) return;
    active = undefined;
    end();
  }

  const controller = new AbortController();
  const options = { signal: controller.signal, capture: true };
  canvas.addEventListener("pointerdown", down, options);
  canvas.addEventListener("pointermove", move, options);
  canvas.addEventListener("lostpointercapture", release, options);
  return () => controller.abort();
}
