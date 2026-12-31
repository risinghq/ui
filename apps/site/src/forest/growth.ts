import type { Section } from "@risinghq/ui/space";
import type { Matrix4 } from "three";
import { Color, Object3D, Vector3 } from "three";

import type { TreeRecord } from "./atlas.ts";
import { randomSource } from "./random.ts";
import { estimateHeight, type Habit, type Species } from "./species.ts";

type Crown = {
  /** Reach of the limbs at a fraction of the crown's height. */
  width: (t: number) => number;
  rise: number;
  /** Fraction of the trunk below the first limb. */
  bare: number;
};

// Every tree grows seven units tall. The viewer scales it to its height in metres.
const top = 7;

const crowns: Record<Habit, Crown> = {
  round: { width: (t) => 2.27 * Math.sqrt(1 - t * t), rise: 1.12, bare: 0.32 },
  oval: { width: (t) => 1.4 * Math.sqrt(1 - t * t), rise: 1.5, bare: 0.28 },
  vase: {
    width: (t) => (1.3 + 1.5 * t) * Math.sqrt(1 - t ** 4),
    rise: 1.7,
    bare: 0.32,
  },
  column: { width: (t) => 0.7 * Math.sqrt(1 - t ** 4), rise: 1.6, bare: 0.2 },
  cone: { width: (t) => 1.65 * (1 - t), rise: 0.02, bare: 0.12 },
  weeping: { width: (t) => 2.3 * Math.sqrt(1 - t * t), rise: -0.7, bare: 0.4 },
};

/** Grow a tree whose trunk is as thick against its height as the inventory measured it. */
export function growth(record: TreeRecord, { habit, leaf, mature }: Species) {
  const random = randomSource(record[6]);
  const pine = leaf === "pine";
  const crown = crowns[habit];
  const metres = estimateHeight(record[3], mature);
  const maturity = metres / mature;
  const trunk = ((record[3] / 200) * top) / metres;

  const branches: Section[][] = [];
  const sprays: Matrix4[] = [];
  const tints: Color[] = [];
  const spray = new Object3D();

  function foliage(base: Vector3, angle: number) {
    const size = (0.62 + random() * 0.54) * (pine ? 1.25 : 1);
    const exposure = Math.hypot(base.x, base.z) * 0.14 + base.y * 0.06;
    const brightness = 0.38 + 0.45 * random() + exposure;
    const aged = Math.sin(base.x * 16 + base.y * 37 + base.z * 5) > 0.997;
    spray.position.copy(base);
    spray.rotation.set(
      random() * 0.95 - 0.35,
      angle,
      random() * 2.5 - 1.25,
      "YXZ",
    );
    spray.scale.setScalar(size);
    spray.updateMatrix();
    sprays.push(spray.matrix.clone());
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
        const stretch = 0.34 + random() * 0.3;
        const lift = (pine ? 0.1 : 0.44) + random() * 0.6;
        limb(
          center,
          direction + turn,
          reach * stretch,
          crown.rise < 0 ? -lift : lift,
          radius * (0.54 - t * 0.29),
          level - 1,
        );
      }
    }
    branches.push(path);
  }

  function growTrunk() {
    const main: Section[] = [];
    const bare = top * crown.bare;
    const count = Math.round((pine ? 38 : 21) * (0.55 + maturity * 0.45));
    let center = new Vector3();

    for (let i = 0; i <= count + 4; i++) {
      const t = Math.max(0, (i - 4) / count);
      center = new Vector3(
        center.x + (random() - 0.5) * 0.13,
        i < 4 ? (i * bare) / 4 : bare + t * (top - bare),
        center.z + (random() - 0.5) * 0.13,
      );
      const radius = trunk * (i === 0 ? 1.65 : 1 - 0.95 * t);
      main.push({ center, radius });
      if (i < 4) continue;

      const angle = i * 2.4 + random() * 0.5;
      const reach = (0.15 + crown.width(t)) * (0.52 + random() * 0.54);
      const rise = crown.rise * (0.65 + random() * 0.72);
      limb(center, angle, reach, rise, radius * (pine ? 0.24 : 0.48), 2);
    }
    branches.push(main);
    return main;
  }

  function breakLimbs(main: Section[]) {
    for (const index of [3, 5, 8]) {
      const { center: base, radius } = main[index]!;
      const angle = random() * Math.PI * 2;
      const axis = new Vector3(Math.cos(angle), 0.7, Math.sin(angle));
      const tip = base.clone().addScaledVector(axis, radius * 1.5);
      branches.push([
        { center: base, radius: radius * 0.58 },
        { center: tip, radius: radius * 0.35 },
        { center: tip.clone().addScaledVector(axis, 0.014), radius: 0 },
      ]);
    }
  }

  function growRoots(main: Section[]) {
    const base = main[0]!.center;
    for (let i = 0; i < 9; i++) {
      const angle = i * 2.4;
      const root = [{ center: main[1]!.center, radius: trunk * 0.76 }];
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
  }

  const main = growTrunk();
  if (maturity > 0.6) breakLimbs(main);
  growRoots(main);
  return { main, branches, sprays, tints, metres };
}
