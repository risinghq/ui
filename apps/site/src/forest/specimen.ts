import { model, surface, sweep, type Section } from "@risinghq/ui/space";
import {
  CanvasTexture,
  Color,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  ShadowMaterial,
  Object3D,
  PlaneGeometry,
  RepeatWrapping,
  SRGBColorSpace,
  TextureLoader,
  Vector3,
  type Texture,
} from "three";

import type { TreeRecord } from "./atlas.ts";

function randomSource(seed: number) {
  let state = seed;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function growth(record: TreeRecord, family: string) {
  const random = randomSource(record[6]);
  const pine = /pine|spruce|fir|cedar/.test(family);
  const narrow = /pear|poplar|aspen/.test(family);
  const branches: Section[][] = [];
  const sprays: Matrix4[] = [];
  const tints: Color[] = [];
  const leaf = new Object3D();
  const trunk = 0.105 + Math.min(record[3], 100) * 0.0027;

  function foliage(base: Vector3, angle: number) {
    const size = (0.62 + random() * 0.54) * (pine ? 1.25 : 1);
    const exposure = Math.hypot(base.x, base.z) * 0.14 + base.y * 0.06;
    const brightness = 0.38 + 0.45 * random() + exposure;
    const aged = Math.sin(base.x * 16 + base.y * 37 + base.z * 5) > 0.974;
    leaf.position.copy(base);
    leaf.rotation.set(
      random() * 0.95 - 0.35,
      angle,
      random() * 2.5 - 1.25,
      "YXZ",
    );
    leaf.scale.setScalar(size);
    leaf.updateMatrix();
    sprays.push(leaf.matrix.clone());
    tints.push(
      new Color(
        (aged ? 1.48 : 0.76) + random() * 0.34,
        (aged ? 0.62 : 0.95) + random() * 0.15,
        (aged ? 0.24 : 0.62) + random() * 0.32,
      ).multiplyScalar(brightness),
    );
  }

  function limb(
    start: Vector3,
    angle: number,
    reach: number,
    rise: number,
    radius: number,
    level: number,
  ) {
    const path: Section[] = [{ center: start, radius }];
    const steps = level === 2 ? 7 : 4;
    let direction = angle;
    let center = start;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      direction += (random() - 0.5) * 0.68;
      const dy = rise / steps + (random() - 0.5) * reach * 0.23;
      center = center
        .clone()
        .add(
          new Vector3(
            (Math.cos(direction) * reach) / steps,
            dy,
            (Math.sin(direction) * reach) / steps,
          ),
        );
      path.push({ center, radius: radius * (1 - 0.92 * t) });

      if (level === 0) {
        if (i > 1) foliage(center, direction + i * 2.4);
      } else if (i >= 2) {
        if (random() < 0.13 && i !== steps) continue;
        const turn = (i % 2 ? 1 : -1) * (0.32 + random() * 0.95);
        const stretch = 0.36 + random() * 0.45;
        limb(
          center,
          direction + turn,
          reach * stretch,
          (pine ? 0.1 : 0.44) + random() * 0.6,
          radius * (0.54 - t * 0.29),
          level - 1,
        );
      }
    }
    branches.push(path);
  }

  const main: Section[] = [];
  let center = new Vector3();
  const count = pine ? 38 : 21;
  const crown = pine ? 1.25 : 2.25;
  for (let i = 0; i <= count + 4; i++) {
    const t = Math.max(0, (i - 4) / count);
    const height = pine ? 8.2 : narrow ? 7.3 : 6.2;
    const y = i < 4 ? (i * crown) / 4 : crown + t * (height - crown);
    center = new Vector3(
      center.x + (random() - 0.5) * 0.13,
      y,
      center.z + (random() - 0.5) * 0.13,
    );
    const radius = trunk * (i === 0 ? 1.65 : 1 - 0.95 * t);
    main.push({ center, radius });
    if (i < 4) continue;

    const angle = i * 2.4 + random() * 0.5;
    const spread = pine
      ? 1.65 * (1 - t)
      : Math.sqrt(1 - t * t) * (narrow ? 1.36 : 2.27);
    const reach = (0.15 + spread) * (0.52 + random() * 0.54);
    const rise = pine
      ? random() * 0.3 - 0.13
      : (narrow ? 1.55 : 1.12) * (0.65 + random() * 0.72);
    limb(center, angle, reach, rise, radius * (pine ? 0.24 : 0.48), 2);
  }
  branches.push(main);

  for (const index of [3, 5, 8]) {
    const { center: base, radius } = main[index];
    const angle = random() * Math.PI * 2;
    const axis = new Vector3(Math.cos(angle), 0.7, Math.sin(angle));
    const tip = base.clone().addScaledVector(axis, radius * 1.5);
    branches.push([
      { center: base, radius: radius * 0.58 },
      { center: tip, radius: radius * 0.35 },
      { center: tip.clone().addScaledVector(axis, 0.014), radius: 0 },
    ]);
  }

  for (let i = 0; i < 9; i++) {
    const angle = i * 2.4;
    const base = main[0].center;
    const root = [{ center: main[1].center, radius: trunk * 0.76 }];
    for (const distance of [0.8, 1.6, 3 + random() * 2]) {
      const height = trunk * Math.max(0, 0.44 / distance - 0.04 * distance);
      root.push({
        center: new Vector3(
          base.x + Math.cos(angle) * trunk * distance,
          height,
          base.z + Math.sin(angle) * trunk * distance,
        ),
        radius: height * 1.4,
      });
    }
    branches.push(root);
  }

  return { branches, sprays, tints, pine };
}

function leafSpray() {
  const geometry = new PlaneGeometry(1, 1, 2, 2).translate(0, 0.48, 0);
  const points = geometry.attributes.position;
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

  return function specimen(record: TreeRecord, family: string) {
    const { branches, sprays, tints, pine } = growth(record, family);
    const bark = surface("bark", {
      map: texture("oak_color_1k.jpg"),
      normalMap: texture("oak_normal_1k.jpg"),
      detail: { pattern: "grain", repeat: [2, 2] },
    });
    const wood = new Mesh(sweep(branches), bark);
    const species = pine
      ? "pine"
      : /ash|locust|walnut/.test(family)
        ? "ash"
        : /aspen|birch/.test(family)
          ? "aspen"
          : "oak";
    const material = surface("foliage", {
      map: texture(species + "_color.png"),
      emissiveMap: texture(species + "_color.png"),
      emissive: 0x323922,
    });
    const geometry = leafSpray();
    const leaves = new InstancedMesh(geometry, material, sprays.length);
    sprays.forEach((matrix, index) => {
      leaves.setMatrixAt(index, matrix);
      leaves.setColorAt(index, tints[index]);
    });

    wood.castShadow = wood.receiveShadow = true;
    leaves.castShadow = leaves.receiveShadow = true;
    const floor = new Mesh(
      new PlaneGeometry(30, 30),
      new ShadowMaterial({ color: 0x413926, opacity: 0.15, depthWrite: false }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;

    const ground = new Mesh(
      new PlaneGeometry(6, 4),
      new MeshBasicMaterial({
        map: shade,
        transparent: true,
        depthWrite: false,
      }),
    );
    ground.rotation.x = -Math.PI / 2;
    leaves.computeBoundingBox();
    const bounds = leaves.boundingBox!;
    const height = bounds.max.y;
    const span = Math.max(
      height,
      bounds.max.x - bounds.min.x,
      bounds.max.z - bounds.min.z,
    );
    const tree = model({ wood, leaves, ground, floor });
    tree.scale.setScalar(11.35 / span);
    tree.position.y = 5.5 - (height * tree.scale.y) / 2;
    return tree;
  };
}
