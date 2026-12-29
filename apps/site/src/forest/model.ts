import {
  cloud,
  paths,
  rods,
  solids,
  type Mark,
  type Position,
  type Segment,
} from "@risinghq/ui/space";
import { Group, Color } from "three";

import type { District, TreeRecord } from "./atlas.ts";

function ground(coords: number[]) {
  const line: Position[] = [];
  for (let i = 0; i < coords.length; i += 2)
    line.push([coords[i], 0, coords[i + 1]]);
  return line;
}

export function neighbourhood(data: District) {
  const group = new Group();
  group.add(
    paths(
      data.paths.map(([, coords]) => ground(coords)),
      0xcacac0,
    ),
  );
  group.add(paths(data.rings.map(ground), 0x656960));
  group.add(
    solids(
      "box",
      data.buildings.map(([x, z, w, d, h]) => ({
        at: [x, h * 5, z],
        size: [w * 10, h * 10, d * 10],
        color: 0xe0ded6,
      })),
    ),
  );
  group.add(
    cloud(
      ground(data.canopy).map((at) => ({ at, color: 0x9db68d })),
      4,
      0.64,
    ),
  );

  const trees = solids(
    "sphere",
    data.trees.map(([x, z, , diameter], i) => {
      const radius = data.span * (0.043 + Math.min(diameter, 100) / 1600);
      return {
        at: [x, radius, z],
        size: [2 * radius, 2 * radius, 2 * radius],
        color: [0x286650, 0x62904f, 0x3d7959][i % 3],
      };
    }),
  );
  group.add(trees);
  return { group, trees };
}

function randomSource(seed: number) {
  let state = seed;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function specimen(record: TreeRecord, family: string) {
  const random = randomSource(record[6]);
  const branches: Segment[] = [];
  const leaves: Mark[] = [];
  const evergreen = /pine|spruce|fir|cedar/.test(family);
  const hue = evergreen ? 0.45 : 0.26 + random() * 0.15;

  function foliage(center: Position, radius: number) {
    for (let i = 0; i < 620; i++) {
      const angle = random() * Math.PI * 2;
      const height = random() * 2 - 1;
      const distance = radius * Math.cbrt(random());
      const width = distance * Math.sqrt(1 - height * height);
      const x = width * Math.cos(angle);
      const light =
        0.29 + 0.15 * height - (0.11 * x) / radius + random() * 0.21;
      const color = new Color().setHSL(
        hue + 0.06 * random(),
        0.24 + random() * 0.29,
        light,
        "srgb",
      );
      leaves.push({
        at: [
          center[0] + x,
          center[1] + distance * height,
          center[2] + width * Math.sin(angle),
        ],
        color,
      });
    }
  }

  function limb(
    start: Position,
    angle: number,
    length: number,
    rise: number,
    radius: number,
    level: number,
  ) {
    const tip: Position = [
      start[0] + length * Math.cos(angle),
      start[1] + rise,
      start[2] + length * Math.sin(angle),
    ];
    branches.push({ from: start, to: tip, radius, color: 0x985538 });
    if (level === 0) {
      foliage(tip, 0.55 + random() * 0.65);
      return;
    }
    for (const turn of [-1, 1]) {
      limb(
        tip,
        angle + turn * (0.35 + random()),
        length * 0.65,
        0.3 + random() * 0.65,
        radius * 0.49,
        level - 1,
      );
    }
  }

  const trunk = 0.095 + Math.min(100, record[3]) * 0.0014;
  branches.push({
    from: [0, 0, 0],
    to: [0, 7.6, 0],
    radius: trunk,
    color: 0x88472c,
  });
  for (let i = 0; i < 26; i++) {
    const fraction = i / 26;
    const spread = evergreen
      ? 1.6 * (1 - fraction)
      : 1.6 * Math.sqrt(1 - fraction ** 2);
    limb(
      [0, 2.4 + fraction * 5, 0],
      i * 2.4,
      spread * (0.62 + random() * 0.5),
      0.55 + random(),
      trunk * 0.42,
      2,
    );
  }

  const group = new Group();
  group.add(rods(branches, 0.34), cloud(leaves, 1.65, 0.76));
  group.add(
    solids("sphere", [
      { at: [0, 0, 0], size: [2.6, 0.025, 1.15], color: 0xdeddd3 },
    ]),
  );
  return group;
}
