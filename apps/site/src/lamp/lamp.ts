import {
  curve,
  lathe,
  model,
  part,
  place,
  plate,
  sweep,
  surface,
  turn,
  clip,
  type Point,
  type Section,
} from "@risinghq/ui/space";
import {
  MathUtils,
  MeshStandardMaterial,
  SpotLight,
  Vector3,
  type ColorRepresentation,
} from "three";

// Sizes are in metres, so an exported lamp arrives at its real size.
const shoulderHeight = 0.075;
const lower = 0.23;
const upper = 0.21;
const furthest = lower + upper - 0.012;
const nearest = 0.11;
const tilt = 0.42;

const base: Point[] = [
  [0, 0],
  [0.086, 0],
  [0.09, 0.004],
  [0.09, 0.012],
  [0.084, 0.019],
  [0.03, 0.023],
  [0.012, 0.03],
  [0.009, 0.036],
  [0.009, 0.06],
  [0, 0.06],
];

const shade: Point[] = [
  ...curve([
    [0.078, -0.082],
    [0.076, -0.07],
    [0.066, -0.045],
    [0.048, -0.02],
    [0.029, -0.004],
    [0.022, 0.006],
  ]),
  [0.021, 0.03],
  [0.016, 0.037],
  [0, 0.038],
];
const lining = curve([
  [0, 0.004],
  [0.026, -0.006],
  [0.046, -0.022],
  [0.064, -0.047],
  [0.074, -0.071],
  [0.078, -0.082],
]);
const bulb = curve([
  [0, -0.066],
  [0.012, -0.063],
  [0.021, -0.053],
  [0.023, -0.043],
  [0.018, -0.03],
  [0.01, -0.018],
  [0.01, 0],
]);

function tube(points: Vector3[], radius: number) {
  return points.map((center): Section => ({ center, radius }));
}

/** A coil along y, with a straight hook at each end. */
function spring(from: number, to: number, x: number, z: number) {
  const coils = 17;
  const steps = coils * 12;
  const points = [new Vector3(x, from - 0.018, z)];
  for (let i = 0; i <= steps; i++) {
    const angle = (i / 12) * Math.PI * 2;
    points.push(
      new Vector3(
        x + Math.cos(angle) * 0.0052,
        from + ((to - from) * i) / steps,
        z + Math.sin(angle) * 0.0052,
      ),
    );
  }
  points.push(new Vector3(x, to + 0.018, z));
  return tube(points, 0.0011);
}

function rail(length: number, z: number) {
  return tube([new Vector3(0, 0, z), new Vector3(0, length, z)], 0.0042);
}

function knuckle(width: number, radius: number) {
  const half = width / 2;
  const drum = lathe([
    [0, -half],
    [radius - 0.002, -half],
    [radius, 0.002 - half],
    [radius, half - 0.002],
    [radius - 0.002, half],
    [0, half],
  ]);
  return drum.rotateX(Math.PI / 2);
}

export function deskLamp(color: ColorRepresentation) {
  const paint = surface("laminate", { color });
  const metal = surface("steel", { metalness: 0.55, roughness: 0.34 });
  const white = surface("laminate", { color: 0xfff6e6 });
  const glow = new MeshStandardMaterial({ color: 0xfff1d8 });

  const light = new SpotLight(0xffd3a0, 0, 2.5, 0.95, 0.55);
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  light.shadow.camera.near = 0.02;
  light.shadow.bias = -0.0006;
  light.shadow.radius = 5;
  // glTF aims a spotlight along its own -z.
  light.target.position.set(0, 0, -1);
  light.add(light.target);

  const lamp = part(lathe(bulb, 32), glow);
  lamp.castShadow = false;
  const head = model({
    shade: part(lathe(shade, 64), paint),
    lining: part(lathe(lining, 64), white),
    bulb: lamp,
    pivot: place(part(knuckle(0.034, 0.009), metal), [0, 0.026, 0]),
    light: place(light, [0, -0.07, 0], [-Math.PI / 2, 0, 0]),
  });

  const forearm = model({
    rails: part(sweep([rail(upper, 0.012), rail(upper, -0.012)], 12), paint),
    spring: part(sweep([spring(0.045, 0.12, 0, 0)], 6), metal),
    head: place(head, [0, upper, 0]),
  });
  const arm = model({
    rails: part(sweep([rail(lower, 0.012), rail(lower, -0.012)], 12), paint),
    springs: part(
      sweep(
        [spring(0.045, 0.135, 0, 0.022), spring(0.045, 0.135, 0, -0.022)],
        6,
      ),
      metal,
    ),
    elbow: place(part(knuckle(0.04, 0.012), metal), [0, lower, 0]),
    forearm: place(forearm, [0, lower, 0]),
  });

  const cheek = plate(
    [
      [-0.013, -0.02],
      [-0.013, 0.014],
      [0.013, 0.014],
      [0.013, -0.02],
    ],
    0.003,
    0.0008,
  ).rotateX(Math.PI / 2);
  const yoke = model({
    left: place(part(cheek, metal), [0, shoulderHeight - 0.004, 0.018]),
    right: place(part(cheek.clone(), metal), [
      0,
      shoulderHeight - 0.004,
      -0.018,
    ]),
    pivot: place(part(knuckle(0.05, 0.01), metal), [0, shoulderHeight, 0]),
    arm: place(arm, [0, shoulderHeight, 0]),
  });
  const lampBody = model({ base: part(lathe(base, 72), paint), yoke });

  /** Puts the head at a point, or as near as the arms reach. */
  function reach(point: Vector3) {
    const yaw = MathUtils.clamp(Math.atan2(-point.z, point.x), -1.2, 1.2);
    const out = Math.max(
      0.05,
      point.x * Math.cos(yaw) - point.z * Math.sin(yaw),
    );
    const up = Math.max(0.045, point.y - shoulderHeight);
    const distance = MathUtils.clamp(Math.hypot(out, up), nearest, furthest);
    const lean = Math.atan2(out, up);
    const bend = Math.acos(
      (lower ** 2 + distance ** 2 - upper ** 2) / (2 * lower * distance),
    );

    const armLean = lean - bend;
    const forearmLean = Math.atan2(
      distance * Math.sin(lean) - lower * Math.sin(armLean),
      distance * Math.cos(lean) - lower * Math.cos(armLean),
    );
    yoke.rotation.y = yaw;
    arm.rotation.z = -armLean;
    forearm.rotation.z = armLean - forearmLean;
    head.rotation.z = forearmLean + tilt;
  }

  function lit(on: boolean) {
    light.intensity = on ? 1.5 : 0;
    glow.emissive.set(on ? 0xffc988 : 0x000000);
    glow.emissiveIntensity = on ? 2.2 : 0;
    white.emissive.set(on ? 0x8a5a2c : 0x000000);
  }

  /** A nod from the pose the lamp has now. */
  function nod() {
    return clip("Nod", [
      turn(arm, "z", [
        [0, 0],
        [0.35, 7],
        [0.8, -5],
        [1.5, 0],
      ]),
      turn(forearm, "z", [
        [0, 0],
        [0.35, 5],
        [0.8, -14],
        [1.5, 0],
      ]),
      turn(head, "z", [
        [0, 0],
        [0.45, 16],
        [0.7, -20],
        [0.95, 8],
        [1.2, -8],
        [1.5, 0],
      ]),
    ]);
  }

  return { body: lampBody, head, paint, reach, lit, nod };
}
