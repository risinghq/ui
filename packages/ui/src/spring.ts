// A spring as a CSS easing. A spring has no end of its own, so its duration is
// two numbers: how long the move seems to take, which a person picks, and how
// long until it is still, which CSS needs.

export type SpringOptions = {
  /** How long the move seems to take, in ms. It settles a little after. */
  duration?: number;
  /** 0 lands without passing the end, 0.2 a little past, 0.4 plays. */
  bounce?: number;
};

export type SpringTiming = {
  /** Until the spring is still, in ms. */
  duration: number;
  easing: string;
};

/** More than this rings for so long that it no longer reads as one move. */
const MOST_BOUNCE = 0.8;

/** How far from the end still counts as moving. */
const STILL = 0.002;

const POINTS_PER_DURATION = 16;

const round = (n: number) => Math.round(n * 1000) / 1000;

/** Where a spring from 0 to 1 is after `time`, in durations. */
function positionAt(time: number, bounce: number): number {
  const damping = 1 - bounce;
  const angle = 2 * Math.PI * time;
  const fade = Math.exp(-damping * angle);
  if (bounce === 0) return 1 - fade * (1 + angle);

  const swing = Math.sqrt(1 - damping ** 2);
  const wave =
    Math.cos(swing * angle) + (damping / swing) * Math.sin(swing * angle);
  return 1 - fade * wave;
}

/** When the spring last leaves the end's neighbourhood, in durations. */
function settledAfter(bounce: number): number {
  const step = 0.02;
  // The swing has faded to a thousandth by here.
  let time = 1.5 / (1 - bounce);
  while (Math.abs(1 - positionAt(time - step, bounce)) < STILL) time -= step;
  return time;
}

/**
 * The time and curve of a spring, for `Element.animate` or, as
 * `${duration}ms ${easing}`, for a CSS transition.
 */
export function spring(options: SpringOptions = {}): SpringTiming {
  const { duration = 300 } = options;
  const bounce = Math.min(Math.max(options.bounce ?? 0.2, 0), MOST_BOUNCE);

  const settled = settledAfter(bounce);
  const last = Math.ceil(settled * POINTS_PER_DURATION);
  const points = Array.from({ length: last + 1 }, (_, i) =>
    i === last ? 1 : round(positionAt((i / last) * settled, bounce)),
  );

  return {
    duration: Math.round(duration * settled),
    easing: `linear(${points.join(", ")})`,
  };
}
