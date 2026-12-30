import {
  BufferGeometry,
  ExtrudeGeometry,
  Float32BufferAttribute,
  LatheGeometry,
  Shape,
  SplineCurve,
  Vector2,
} from "three";

export type Point = [number, number];
/** A cross-section: its place along z, its full width and height, and the y of its middle. */
export type Station = [z: number, width: number, height: number, y?: number];

const chamfered: Point[] = [
  [-0.68, -1],
  [0.68, -1],
  [1, -0.46],
  [1, 0.42],
  [0.69, 1],
  [-0.69, 1],
  [-1, 0.42],
  [-1, -0.46],
];

function checkStations(stations: Station[]) {
  if (stations.length < 2)
    throw new RangeError("A hull needs at least two stations");
  stations.forEach(([z, width, height, y = 0], index) => {
    const valid = [z, width, height, y].every(Number.isFinite);
    if (!valid || width <= 0 || height <= 0)
      throw new RangeError(`Station ${index} needs a positive finite size`);
    if (index && z <= stations[index - 1][0])
      throw new RangeError(`Station ${index} must lie beyond the one before`);
  });
}

/**
 * A flat-shaded body skinned over stations that run along +z.
 * The section is convex, counterclockwise from +z, and spans -1 to 1 each way.
 */
export function hull(stations: Station[], section = chamfered) {
  checkStations(stations);
  const positions: number[] = [];
  const uv: number[] = [];
  const sides = section.length;

  function corner(row: number, side: number) {
    const [z, width, height, y = 0] = stations[row];
    const [across, up] = section[side % sides];
    positions.push((across * width) / 2, y + (up * height) / 2, z);
  }

  for (let row = 1; row < stations.length; row++) {
    for (let side = 0; side < sides; side++) {
      const corners: Point[] = [
        [row - 1, side],
        [row - 1, side + 1],
        [row, side + 1],
        [row - 1, side],
        [row, side + 1],
        [row, side],
      ];
      for (const [at, edge] of corners) {
        corner(at, edge);
        uv.push(edge / sides, stations[at][0]);
      }
    }
  }

  function cap(row: number, order: (side: number) => number[]) {
    for (let side = 1; side < sides - 1; side++) {
      for (const edge of order(side)) {
        corner(row, edge);
        uv.push(...section[edge].map((value) => (value + 1) / 2));
      }
    }
  }
  cap(0, (side) => [0, side + 1, side]);
  cap(stations.length - 1, (side) => [0, side, side + 1]);

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  geometry.computeVertexNormals();
  return geometry;
}

/** A smooth line through a few points, for a lathe profile or a plate outline. */
export function curve(through: Point[], steps = 24) {
  const spline = new SplineCurve(through.map(([x, y]) => new Vector2(x, y)));
  return spline.getPoints(steps).map(({ x, y }): Point => [x, y]);
}

const crease = Math.PI / 6;

function sharp(before: Vector2, corner: Vector2, after: Vector2) {
  const arriving = corner.clone().sub(before);
  const leaving = after.clone().sub(corner);
  return Math.abs(arriving.angleTo(leaving)) > crease;
}

/**
 * A round body turned about y from a profile of [radius, y] points.
 * The outside lies to the right of the profile's direction, so draw it upwards.
 * Corners over 30 degrees stay crisp.
 */
export function lathe(profile: Point[], sides = 48) {
  if (profile.length < 2 || profile.some(([radius]) => !(radius >= 0)))
    throw new RangeError("A profile needs two points and no negative radius");
  const points = profile.map(([radius, y]) => new Vector2(radius, y));
  // Three averages the normals of neighbouring edges, unless the point repeats.
  const creased = points.flatMap((point, i) => {
    const inside = i > 0 && i < points.length - 1;
    return inside && sharp(points[i - 1], point, points[i + 1])
      ? [point, point.clone()]
      : [point];
  });
  return new LatheGeometry(creased, sides);
}

/** A flat sheet lying in x and z, centred on y = 0. The bevel adds to every side. */
export function plate(outline: Point[], thickness: number, bevel = 0) {
  const shape = new Shape(outline.map(([x, z]) => new Vector2(x, -z)));
  const sheet = new ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: bevel > 0,
    bevelSegments: 2,
    bevelSize: bevel,
    bevelThickness: bevel,
  });
  return sheet.rotateX(-Math.PI / 2).translate(0, -thickness / 2, 0);
}
