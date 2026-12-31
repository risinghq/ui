// The lens blur, as pure functions of the pose and the frame's size. The set
// is a plane, so its distance from the camera changes linearly across the
// screen. Each blur layer is masked to the band of that line where the circle
// of confusion is close to its own radius.

/** Degrees around x, y and z, applied in that order as CSS does. */
export type Tilt = [number, number, number];

export type Slope = {
  /** CSS gradient angle pointing away from the camera, in degrees. */
  angle: number;
  /** Pixels of depth per pixel across the screen along that angle. */
  rate: number;
};

const RAD = Math.PI / 180;

/**
 * How depth changes across the screen for a plane tilted by `tilt`. The
 * plane's normal after rotateX(a) rotateY(b) rotateZ(c) is
 * (sin b, −sin a cos b, cos a cos b) in CSS axes, with y down and z toward the
 * viewer; rotateZ spins the plane in itself and leaves the normal alone.
 */
export function slope([x, y]: Tilt): Slope {
  const a = x * RAD;
  const b = y * RAD;
  const nx = Math.sin(b);
  const ny = -Math.sin(a) * Math.cos(b);
  const nz = Math.max(1e-3, Math.cos(a) * Math.cos(b));
  // Distance from the viewer grows along (nx, ny) / nz on screen. A CSS
  // gradient angle points along (sin θ, −cos θ).
  return {
    angle: Math.atan2(nx, -ny) / RAD,
    rate: Math.hypot(nx, ny) / nz,
  };
}

/** Length of a CSS gradient line at `angle` across a w × h box. */
export function lineLength(angle: number, w: number, h: number): number {
  const t = angle * RAD;
  return Math.abs(w * Math.sin(t)) + Math.abs(h * Math.cos(t));
}

/** Blur radius of each layer, smallest first: halves down from `aperture`. */
export function radii(aperture: number, layers: number): number[] {
  return Array.from(
    { length: layers },
    (_, i) => aperture / 2 ** (layers - 1 - i),
  );
}

const pct = (s: number) => `${(s * 100).toFixed(2)}%`;

/**
 * A mask per layer. `focus` is the sharp point on the gradient line, 0 at the
 * nearest edge and 1 at the farthest. Blur grows as `aperture` px per frame
 * height of depth away from focus. A layer is opaque where the blur is between
 * its radius and the next one's, and fades in and out over 30% either side.
 * Masks of layers the frame never reaches are null.
 */
export function masks(
  { angle, rate }: Slope,
  focus: number,
  aperture: number,
  w: number,
  h: number,
  layers: number,
): (string | null)[] {
  const span = lineLength(angle, w, h);
  // Blur per unit of gradient line.
  const perUnit = (aperture * span * rate) / h;
  const reach = Math.max(focus, 1 - focus);
  const r = radii(aperture, layers);
  return r.map((radius, i) => {
    if (perUnit <= 0) return null;
    const near = radius / perUnit;
    if (near > reach) return null;
    const far = i + 1 < r.length ? r[i + 1]! / perUnit : Infinity;
    const stops: [number, string][] = [];
    if (far === Infinity) stops.push([focus - reach - 1, "#000"]);
    else stops.push([focus - far * 1.3, "#0000"], [focus - far, "#000"]);
    stops.push(
      [focus - near, "#000"],
      [focus - near * 0.7, "#0000"],
      [focus + near * 0.7, "#0000"],
      [focus + near, "#000"],
    );
    if (far === Infinity) stops.push([focus + reach + 1, "#000"]);
    else stops.push([focus + far, "#000"], [focus + far * 1.3, "#0000"]);
    const list = stops.map(([s, c]) => `${c} ${pct(s)}`).join(", ");
    return `linear-gradient(${angle.toFixed(2)}deg, ${list})`;
  });
}
