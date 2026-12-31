import {
  BufferGeometry,
  ExtrudeGeometry,
  Float32BufferAttribute,
  LatheGeometry,
  Path,
  Shape,
  ShapeGeometry,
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
    if (index && z <= stations[index - 1]![0])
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
    const [z, width, height, y = 0] = stations[row]!;
    const [across, up] = section[side % sides]!;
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
        uv.push(edge / sides, stations[at]![0]);
      }
    }
  }

  function cap(row: number, order: (side: number) => number[]) {
    for (let side = 1; side < sides - 1; side++) {
      for (const edge of order(side)) {
        corner(row, edge);
        uv.push(...section[edge]!.map((value) => (value + 1) / 2));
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
    return inside && sharp(points[i - 1]!, point, points[i + 1]!)
      ? [point, point.clone()]
      : [point];
  });
  return new LatheGeometry(creased, sides);
}

/** A rectangle with round corners, as an outline for a plate, a face or a hole. */
export function rounded(
  width: number,
  height: number,
  radius: number,
  [x, y]: Point = [0, 0],
) {
  const [right, top] = [width / 2 - radius, height / 2 - radius];
  if (!(radius >= 0 && right >= 0 && top >= 0))
    throw new RangeError("A corner radius fits within half of each side");
  const centres: Point[] = [
    [right, top],
    [-right, top],
    [-right, -top],
    [right, -top],
  ];
  const steps = radius ? 8 : 0;
  return centres.flatMap(([cx, cy], corner) =>
    Array.from({ length: steps + 1 }, (_, i): Point => {
      const angle = ((corner + (steps && i / steps)) * Math.PI) / 2;
      return [
        x + cx + radius * Math.cos(angle),
        y + cy + radius * Math.sin(angle),
      ];
    }),
  );
}

function cut(outline: Point[], holes: Point[][]) {
  const flat = (points: Point[]) => points.map(([x, z]) => new Vector2(x, -z));
  const shape = new Shape(flat(outline));
  shape.holes.push(...holes.map((hole) => new Path(flat(hole))));
  return shape;
}

/** The printed side of a plate: it faces up, and one image covers its bounds. */
export function face(outline: Point[], holes: Point[][] = []) {
  const sheet = new ShapeGeometry(cut(outline, holes));
  sheet.computeBoundingBox();
  const { min, max } = sheet.boundingBox!;
  const position = sheet.getAttribute("position");
  const uv = sheet.getAttribute("uv");
  for (let i = 0; i < uv.count; i++)
    uv.setXY(
      i,
      (position.getX(i) - min.x) / (max.x - min.x),
      (position.getY(i) - min.y) / (max.y - min.y),
    );
  return sheet.rotateX(-Math.PI / 2);
}

/** A flat sheet lying in x and z, centred on y = 0. The bevel adds to every side and narrows the holes. */
export function plate(
  outline: Point[],
  thickness: number,
  bevel = 0,
  holes: Point[][] = [],
) {
  const sheet = new ExtrudeGeometry(cut(outline, holes), {
    depth: thickness,
    bevelEnabled: bevel > 0,
    bevelSegments: 2,
    bevelSize: bevel,
    bevelThickness: bevel,
  });
  return sheet.rotateX(-Math.PI / 2).translate(0, -thickness / 2, 0);
}
