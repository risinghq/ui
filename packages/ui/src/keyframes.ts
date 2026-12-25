// Moves with several keyframes, timed the way an animation editor times them:
// each keyframe says how the value arrives at it and how it leaves. A curve
// between two keyframes is one cubic-bezier, so the browser runs the result.
//
// "In" is the side before a keyframe and "out" the side after it. So
// "easy-ease-in" lands softly, which CSS calls ease-out.

import { motionAllowed } from "./motion.ts";

export type Interpolation =
  /** Constant speed on both sides, with a corner at the keyframe. */
  | "linear"
  /** Slows to a stop at the keyframe, then leaves slowly. */
  | "easy-ease"
  /** Slows to a stop at the keyframe. */
  | "easy-ease-in"
  /** Leaves the keyframe slowly. */
  | "easy-ease-out"
  /** Passes through at a speed set by the keyframes on either side. */
  | "auto-bezier"
  /** Goes a tenth past the keyframe and comes back, then leaves slowly. */
  | "overshoot"
  /** Slows to a stop at the keyframe, then winds back before it leaves. */
  | "anticipate"
  /** Stays at this value until the next keyframe, then jumps. */
  | "hold";

export type Key = {
  /** When, from 0 at the start of the animation to 1 at its end. */
  at: number;
  value: number;
  /** "linear" when absent. */
  ease?: Interpolation;
  /** How much of the time to its neighbour an eased side takes: 0 to 1. */
  influence?: number;
};

export type Track = {
  /** The CSS property, in camel case as `Element.animate` takes it. */
  property: string;
  /** In order of time. */
  keys: Key[];
  /** Writes a value as CSS, such as `(y) => `0 ${y}px``. */
  format?: (value: number) => string;
};

/** Where one end of a curve pulls: for how long, and at what speed. */
type Handle = { influence: number; speed: number };

const EASED = 1 / 3;
const STRAIGHT = 1 / 6;

/** How far a handle pulls past its keyframe. The curve goes a fifth as far. */
const PULL = 0.5;

/** The side on which each of these presets passes its keyframe. */
const PASSES = { overshoot: "in", anticipate: "out" } as const;

const round = (n: number) => Math.round(n * 1000) / 1000;

const speedBetween = (from: Key, to: Key) =>
  (to.value - from.value) / (to.at - from.at);

/**
 * The speed that carries a value smoothly through `keys[i]`. It is 0 where the
 * value turns around, and never so high that the curve would pass a keyframe.
 */
function speedThrough(keys: Key[], i: number): number {
  const before = keys[i - 1];
  const here = keys[i]!;
  const after = keys[i + 1];
  if (!before || !after) {
    return before ? speedBetween(before, here) : speedBetween(here, after!);
  }

  const arriving = speedBetween(before, here);
  const leaving = speedBetween(here, after);
  if (arriving * leaving <= 0) return 0;
  const mean = Math.abs(speedBetween(before, after));
  const limit = 3 * Math.min(Math.abs(arriving), Math.abs(leaving));
  return Math.sign(arriving) * Math.min(mean, limit);
}

function handle(
  keys: Key[],
  i: number,
  side: "in" | "out",
  straight: number,
): Handle {
  const { ease = "linear", influence = EASED } = keys[i]!;
  if (ease === "auto-bezier") {
    return { influence: EASED, speed: speedThrough(keys, i) };
  }
  if (ease === "overshoot" || ease === "anticipate") {
    const backwards = (-PULL * straight) / influence;
    return { influence, speed: PASSES[ease] === side ? backwards : 0 };
  }
  if (ease === "easy-ease" || ease === `easy-ease-${side}`) {
    return { influence, speed: 0 };
  }
  return { influence: STRAIGHT, speed: straight };
}

/** The CSS easing from `keys[i]` to the key after it. */
function easingAfter(keys: Key[], i: number): string {
  const from = keys[i]!;
  const to = keys[i + 1];
  if (!to) return "linear";
  if (from.ease === "hold") return "steps(1, end)";
  if (from.value === to.value) return "linear";

  const straight = speedBetween(from, to);
  const out = handle(keys, i, "out", straight);
  const into = handle(keys, i + 1, "in", straight);
  if (out.speed === straight && into.speed === straight) return "linear";

  const points = [
    out.influence,
    (out.influence * out.speed) / straight,
    1 - into.influence,
    1 - (into.influence * into.speed) / straight,
  ];
  return `cubic-bezier(${points.map(round).join(", ")})`;
}

/** Holds the first and last values out to the ends of the animation. */
function fillEnds(keys: Key[]): Key[] {
  const first = keys[0];
  const last = keys.at(-1);
  if (!first || !last) return [];
  return [
    ...(first.at > 0 ? [{ ...first, at: 0 }] : []),
    ...keys,
    ...(last.at < 1 ? [{ ...last, at: 1 }] : []),
  ];
}

function framesOf({ property, keys, format = String }: Track): Keyframe[] {
  const easings = keys.map((_, i) => easingAfter(keys, i));
  return fillEnds(keys).map((key) => ({
    offset: key.at,
    [property]: format(key.value),
    easing: easings[keys.indexOf(key)] ?? "linear",
  }));
}

/** The keyframes of `tracks`, for `Element.animate`. */
export function keyframes(...tracks: Track[]): Keyframe[] {
  return tracks
    .flatMap(framesOf)
    .toSorted((a, b) => Number(a.offset) - Number(b.offset));
}

/**
 * Animates `el` along `tracks`. Under reduced motion or data-motion="off" the
 * animation is over at once, in its last state.
 */
export function playKeyframes(
  el: Element,
  tracks: Track[],
  options: KeyframeAnimationOptions,
): Animation {
  const still = { duration: 0, delay: 0, endDelay: 0, iterations: 1 };
  return el.animate(
    keyframes(...tracks),
    motionAllowed() ? options : { ...options, ...still },
  );
}
