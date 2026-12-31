import { model, rods, surface, sweep, type Position } from "@risinghq/ui/space";
import {
  CanvasTexture,
  Color,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  RepeatWrapping,
  ShadowMaterial,
  SRGBColorSpace,
  TextureLoader,
  type Texture,
} from "three";

import type { TreeRecord } from "./atlas.ts";
import { drawSpray } from "./foliage.ts";
import { growth } from "./growth.ts";
import { species, type Leaf } from "./species.ts";

function leafSpray() {
  const geometry = new PlaneGeometry(1, 1, 2, 2).translate(0, 0.48, 0);
  const points = geometry.getAttribute("position");
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i);
    const y = points.getY(i);
    points.setZ(i, 0.29 * y * y - 0.48 * x * x);
  }
  geometry.computeVertexNormals();
  return geometry;
}

function shadow() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ink = canvas.getContext("2d")!;
  const shade = ink.createRadialGradient(128, 128, 0, 128, 128, 128);
  shade.addColorStop(0, "rgba(36,29,13,.62)");
  shade.addColorStop(0.12, "rgba(36,29,13,.32)");
  shade.addColorStop(0.52, "rgba(54,65,24,.09)");
  shade.addColorStop(1, "rgba(54,65,24,0)");
  ink.fillStyle = shade;
  ink.fillRect(0, 0, 256, 256);
  return new CanvasTexture(canvas);
}

/** The ground catches the sun's shadow and darkens where the trunk meets it. */
function earth(shade: Texture) {
  const floor = new Mesh(
    new PlaneGeometry(30, 30),
    new ShadowMaterial({ color: 0x413926, opacity: 0.15, depthWrite: false }),
  );
  floor.receiveShadow = true;

  const contact = new Mesh(
    new PlaneGeometry(6, 4),
    new MeshBasicMaterial({ map: shade, transparent: true, depthWrite: false }),
  );
  const ground = model({ floor, contact });
  ground.rotation.x = -Math.PI / 2;
  return ground;
}

/** A surveyor's pole two metres tall, banded every half metre, gives the tree a scale. */
function rangingPole() {
  const bands = [0, 0.5, 1, 1.5].map((y, index) => ({
    from: [0, y, 0] as Position,
    to: [0, y + 0.5, 0] as Position,
    radius: 0.03,
    color: index % 2 ? 0xf4f1e8 : 0xc8472f,
  }));
  const pole = rods(bands);
  pole.castShadow = true;
  return pole;
}

// Textures from Daniel Greenheck's EZ Tree 1.1.0, licensed in public/forest/LICENSE.
export function nursery(render: () => void) {
  const loader = new TextureLoader();
  const maps = new Map<string, Texture>();
  const shade = shadow();
  function texture(file: string) {
    const cached = maps.get(file);
    if (cached) return cached;
    const map = loader.load("/forest/" + file, render);
    if (file.includes("color")) map.colorSpace = SRGBColorSpace;
    map.wrapS = map.wrapT = RepeatWrapping;
    map.anisotropy = 4;
    maps.set(file, map);
    return map;
  }

  function spray(leaf: Leaf) {
    if (leaf === "oak" || leaf === "ash" || leaf === "pine")
      return texture(leaf + "_color.png");
    const drawn = maps.get(leaf) ?? drawSpray(leaf);
    maps.set(leaf, drawn);
    return drawn;
  }

  return function specimen(record: TreeRecord, name: string, family: string) {
    const kind = species(name, family);
    const { branches, sprays, tints, metres } = growth(record, kind);
    const bark = surface("bark", {
      ...(kind.smooth
        ? { color: kind.smooth }
        : { map: texture("oak_color_1k.jpg") }),
      normalMap: texture("oak_normal_1k.jpg"),
      detail: { pattern: "grain", repeat: [2, 2] },
    });
    if (kind.smooth) bark.normalScale.setScalar(0.25);
    const wood = new Mesh(sweep(branches), bark);

    const artwork = spray(kind.leaf);
    const foliage = surface("foliage", {
      color: kind.tint,
      map: artwork,
      emissiveMap: artwork,
      emissive: new Color(0x323922).multiply(new Color(kind.tint)),
    });
    const leaves = new InstancedMesh(leafSpray(), foliage, sprays.length);
    sprays.forEach((matrix, index) => {
      leaves.setMatrixAt(index, matrix);
      leaves.setColorAt(index, tints[index]!);
    });
    wood.castShadow = wood.receiveShadow = true;
    leaves.castShadow = leaves.receiveShadow = true;

    leaves.computeBoundingBox();
    const { min, max } = leaves.boundingBox!;
    const height = max.y;
    const span = Math.max(height, max.x - min.x, max.z - min.z);

    const pole = rangingPole();
    pole.scale.setScalar(height / metres);
    pole.position.set(-1.2, 0, 0.5);

    const tree = model({ wood, leaves, ground: earth(shade), pole });
    tree.scale.setScalar(11.35 / span);
    tree.position.y = 5.5 - (height * tree.scale.y) / 2;
    return { tree, metres };
  };
}
