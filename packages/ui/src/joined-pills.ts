// The outline of two pills that part like drops: one comes out of the other, a
// neck joins them, thins and breaks. The theme moves the numbers, as registered
// properties with transitions, and a part draws the outline from them on every
// frame. So the site's durations and curves still rule, and a change of mind
// turns the movement round from where it is.

export type Pill = {
  left: number;
  width: number;
  height: number;
};

type Ends = {
  radius: number;
  /** The centres of its two round ends. */
  start: number;
  end: number;
};

/** The round corner between two pills. */
type Fillet = {
  x: number;
  y: number;
  /** The point of each pill's middle line that it is measured from. */
  main: number;
  twin: number;
};

const round = (n: number) => Math.round(n * 100) / 100;

function endsOf({ left, width, height }: Pill): Ends {
  const radius = Math.max(Math.min(width, height) / 2, 0);
  return { radius, start: left + radius, end: left + width - radius };
}

/** Where a corner of the radius `reach` touches both pills. */
function filletOf(main: Ends, twin: Ends, reach: number): Fillet {
  const near = main.radius + reach;
  const far = twin.radius + reach;
  const along = Math.sqrt(Math.abs(near ** 2 - far ** 2));

  // It rests on the flat side of the lower pill where it can.
  if (near >= far) {
    const x = main.end + along;
    if (x >= twin.start && x <= twin.end)
      return { x, y: far, main: main.end, twin: x };
  } else {
    const x = twin.start - along;
    if (x <= main.end && x >= main.start)
      return { x, y: near, main: x, twin: twin.start };
  }

  // Else it lies between two round ends.
  const end = main.end + along < twin.start ? twin.start : twin.end;
  const apart = end - main.end;
  const x = (apart ** 2 + near ** 2 - far ** 2) / (2 * apart);
  const y = Math.sqrt(Math.max(near ** 2 - x ** 2, 0));
  return { x: main.end + x, y, main: main.end, twin: end };
}

/**
 * The radius of the neck of two pills that part. It is `widest` while they
 * touch and thins as the gap grows, so that nothing is left of it at `gap`,
 * where they come to rest.
 */
export function neckReach(
  main: Pill,
  twin: Pill,
  widest: number,
  gap: number,
): number {
  const thinnest = gap * 0.48;
  const parted = (twin.left - main.left - main.width) / gap;
  const reach = widest - (widest - thinnest) * parted;
  return Math.min(Math.max(reach, Math.min(thinnest, 1)), widest);
}

/**
 * The outline of `main` and of `twin`, which leaves it at its right, as the
 * data of an SVG path around the line y = 0. `reach` is the radius of the neck:
 * the pills touch until they are about twice that apart. `mirror` is the width
 * to turn the picture round in, for right to left.
 */
export function joinedPills(
  main: Pill,
  twin: Pill,
  reach: number,
  mirror?: number,
): string {
  const a = endsOf(main);
  const b = endsOf(twin);
  const at = (x: number, y: number) =>
    `${round(mirror === undefined ? x : mirror - x)} ${round(y)}`;
  const arc = (radius: number, x: number, y: number, isHollow = false) => {
    const turn = isHollow === (mirror === undefined) ? 0 : 1;
    return `A${round(radius)} ${round(radius)} 0 0 ${turn} ${at(x, y)}`;
  };
  const alone = ({ radius, start, end }: Ends) =>
    `M${at(start, -radius)}L${at(end, -radius)}${arc(radius, end, radius)}` +
    `L${at(start, radius)}${arc(radius, start, -radius)}Z`;

  const isInside =
    twin.left + twin.width <= main.left + main.width + 0.1 &&
    b.radius <= a.radius;
  if (isInside) return alone(a);
  if (b.start - a.end >= a.radius + b.radius + 2 * reach)
    return alone(a) + alone(b);

  const corner = filletOf(a, b, reach);
  const touch = (centre: number, radius: number) => {
    const part = radius / (radius + reach);
    return [centre + (corner.x - centre) * part, corner.y * part] as const;
  };
  const [ax, ay] = touch(corner.main, a.radius);
  const [bx, by] = touch(corner.twin, b.radius);
  // A round twin that barely shows is touched beyond its own top.
  const isPastTwin = corner.twin === b.end && bx >= b.end;

  // The neck is broken, and each pill keeps a tip that points at the other.
  if (corner.y < reach && corner.twin === b.start && corner.x < b.start) {
    const tip = Math.sqrt(reach ** 2 - corner.y ** 2);
    return (
      `M${at(a.start, -a.radius)}L${at(a.end, -a.radius)}` +
      `${arc(a.radius, ax, -ay)}${arc(reach, corner.x - tip, 0, true)}` +
      `${arc(reach, ax, ay, true)}${arc(a.radius, a.end, a.radius)}` +
      `L${at(a.start, a.radius)}${arc(a.radius, a.start, -a.radius)}Z` +
      `M${at(corner.x + tip, 0)}${arc(reach, bx, -by, true)}` +
      `${arc(b.radius, b.start, -b.radius)}L${at(b.end, -b.radius)}` +
      `${arc(b.radius, b.end, b.radius)}L${at(b.start, b.radius)}` +
      `${arc(b.radius, bx, by)}${arc(reach, corner.x + tip, 0, true)}Z`
    );
  }

  const isFlat = corner.main < a.end;
  const toCorner = isFlat
    ? `L${at(ax, -ay)}`
    : `L${at(a.end, -a.radius)}${arc(a.radius, ax, -ay)}`;
  const fromCorner = isFlat
    ? `L${at(a.start, a.radius)}`
    : `${arc(a.radius, a.end, a.radius)}L${at(a.start, a.radius)}`;
  const isOnFlatTwin = corner.twin > b.start && !isPastTwin;
  const around = isPastTwin
    ? arc(b.radius, bx, by)
    : (isOnFlatTwin ? "" : arc(b.radius, b.start, -b.radius)) +
      `L${at(b.end, -b.radius)}${arc(b.radius, b.end, b.radius)}` +
      (isOnFlatTwin
        ? `L${at(bx, by)}`
        : `L${at(b.start, b.radius)}${arc(b.radius, bx, by)}`);
  return (
    `M${at(a.start, -a.radius)}${toCorner}${arc(reach, bx, -by, true)}` +
    `${around}${arc(reach, ax, ay, true)}${fromCorner}` +
    `${arc(a.radius, a.start, -a.radius)}Z`
  );
}

/**
 * Calls `draw` now, and on every frame while a transition of `root` itself
 * runs. Returns the teardown.
 */
export function drawWhileMoving(
  root: HTMLElement,
  draw: () => void,
): () => void {
  let frame = 0;

  function next() {
    draw();
    frame = root.getAnimations().length > 0 ? requestAnimationFrame(next) : 0;
  }
  function start(event: Event) {
    if (event.target === root && !frame) frame = requestAnimationFrame(next);
  }

  // Without motion no transition runs, and the outline still has to change.
  const changing = new MutationObserver(draw);
  changing.observe(root, { attributeFilter: ["data-state"] });
  root.addEventListener("transitionrun", start);
  draw();
  return () => {
    changing.disconnect();
    root.removeEventListener("transitionrun", start);
    cancelAnimationFrame(frame);
  };
}
