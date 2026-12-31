import {
  BufferGeometry,
  DynamicDrawUsage,
  Float32BufferAttribute,
  PlaneGeometry,
  Vector3,
  type Curve,
} from "three";

/** A flexible strip facing the positive Z axis. Reuse the vertex buffers as its path moves. */
export class RibbonGeometry extends PlaneGeometry {
  private readonly samples: Vector3[];
  private readonly tangent = new Vector3();
  constructor(
    private readonly width: number,
    segments = 32,
  ) {
    super(1, 1, 1, segments);
    this.samples = Array.from({ length: segments + 1 }, () => new Vector3());
    const positions = this.getAttribute("position") as Float32BufferAttribute;
    const uv = this.getAttribute("uv");
    positions.setUsage(DynamicDrawUsage);
    for (let i = 0; i <= segments; i++) {
      uv.setXY(2 * i, i / segments, 1);
      uv.setXY(2 * i + 1, i / segments, 0);
    }
  }

  follow(curve: Curve<Vector3>) {
    const last = this.samples.length - 1;
    const positions = this.getAttribute("position");
    this.samples.forEach((point, i) => curve.getPoint(i / last, point));
    this.samples.forEach((point, i) => {
      this.tangent.subVectors(
        this.samples[Math.min(last, i + 1)]!,
        this.samples[Math.max(0, i - 1)]!,
      );
      const { x, y } = this.tangent;
      const scale = this.width / (2 * (Math.hypot(x, y) || 1));
      positions.setXYZ(
        2 * i,
        point.x - y * scale,
        point.y + x * scale,
        point.z,
      );
      positions.setXYZ(
        2 * i + 1,
        point.x + y * scale,
        point.y - x * scale,
        point.z,
      );
    });
    positions.needsUpdate = true;
    this.computeVertexNormals();
    this.computeBoundingSphere();
    if (this.boundingBox) this.computeBoundingBox();
  }
}

export type Section = { center: Vector3; radius: number };

/** Batch variable-radius tubes. Rings share a transported frame so bending a path doesn't twist its UV seam. */
export function sweep(paths: Section[][], sides = 8) {
  if (!Number.isInteger(sides) || sides < 3)
    throw new RangeError("A tube needs at least three sides");
  const positions: number[] = [];
  const normals: number[] = [];
  const uv: number[] = [];
  const indices: number[] = [];
  const tangent = new Vector3(),
    right = new Vector3(),
    across = new Vector3(),
    normal = new Vector3(),
    point = new Vector3();

  function ring(
    section: Section,
    next: Section,
    offset: number,
    connect: boolean,
  ) {
    const { center, radius } = section;
    const first = positions.length / 3;
    const run = next.center.distanceTo(center);
    const slope = run ? (radius - next.radius) / run : 0;
    for (let i = 0; i <= sides; i++) {
      const angle = (i * Math.PI * 2) / sides;
      normal
        .copy(right)
        .multiplyScalar(Math.cos(angle))
        .addScaledVector(across, Math.sin(angle));
      point.copy(center).addScaledVector(normal, radius);
      positions.push(point.x, point.y, point.z);
      normal.addScaledVector(tangent, slope).normalize();
      normals.push(normal.x, normal.y, normal.z);
      uv.push(i / sides, offset);

      if (connect && i < sides) {
        const current = first + i;
        const previous = current - sides - 1;
        indices.push(
          previous,
          previous + 1,
          current,
          current,
          previous + 1,
          current + 1,
        );
      }
    }
  }

  for (const path of paths) {
    if (path.length < 2) continue;
    let offset = 0;
    right.set(1, 0, 0);
    for (let i = 0; i < path.length; i++) {
      const previous = path[Math.max(0, i - 1)]!;
      const current = path[i]!;
      const next = path[Math.min(i + 1, path.length - 1)]!;
      tangent.subVectors(next.center, previous.center);
      if (tangent.lengthSq() === 0 || current.radius < 0)
        throw new RangeError("Use distinct tube centres and nonnegative radii");
      tangent.normalize();

      if (Math.abs(tangent.dot(right)) > 0.999) {
        if (Math.abs(tangent.x) < 0.8) right.set(1, 0, 0);
        else right.set(0, 1, 0);
      }
      across.crossVectors(tangent, right).normalize();
      right.crossVectors(across, tangent);
      offset +=
        current.center.distanceTo(previous.center) /
        Math.max(0.2, Math.PI * (previous.radius + current.radius));
      ring(current, next, offset, i > 0);
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new Float32BufferAttribute(normals, 3));
  geometry.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  return geometry;
}
