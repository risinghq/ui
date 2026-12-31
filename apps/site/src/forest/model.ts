import { cloud, paths, solids, type Position } from "@risinghq/ui/space";
import { Group } from "three";

import type { District } from "./atlas.ts";

function ground(coords: number[]) {
  const line: Position[] = [];
  for (let i = 0; i < coords.length; i += 2)
    line.push([coords[i]!, 0, coords[i + 1]!]);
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
        color: [0x286650, 0x62904f, 0x3d7959][i % 3]!,
      };
    }),
  );
  group.add(trees);
  return { group, trees };
}
