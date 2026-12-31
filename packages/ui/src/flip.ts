// Animates a list as its children change: a new child enters, a removed child
// leaves from where it stood, and a child that moved slides from its old place.
// It watches the DOM, so whatever renders the list keeps owning it.
//
// A removed child is put back, out of flow and inert, until its exit ends.
// Offsets and the put-back child share one containing block, so the list need
// not be positioned. A child that a framework moves is removed and added in one
// batch; it is still in the list when the batch arrives, so it slides.
//
// Slides add up: a child that moves again mid-slide gets a second slide on top
// of the first, so it keeps its speed and never starts again from rest.
//
// Timing comes from the theme's tokens on the list: --duration-slow and
// --ease-out, --stagger between children that enter together, and
// --enter-distance, --enter-scale and --enter-blur for the movement.
// --list-enter-duration, --list-leave-duration, --list-slide-duration and
// --list-slide-ease set one part of it alone. Nothing animates under reduced
// motion or data-motion="off".

import { milliseconds } from "./css-time.ts";
import { motionAllowed } from "./motion.ts";

export type ListMovement = "rise" | "scale" | "blur";

export type ListMotionOptions = {
  /** How a child enters and leaves, besides fading. Defaults to ["scale"]. */
  movement?: ListMovement[];
  /** Keeps a child that enters unseen until the ones that slide or leave have
   * cleared its place, so two never show over each other. */
  waitForRoom?: boolean;
};

type Box = { left: number; top: number; width: number; height: number };

type Clock = { duration: number; easing: string };

type Timing = {
  enter: Clock;
  leave: Clock;
  slide: Clock;
  stagger: number;
  /** The state a child enters from and leaves to. */
  away: Keyframe;
};

const SLIDE = "rising-flip";

/** How much two boxes may still overlap, as a share of their size. A line of
 * text does not fill its box, so its ink is clear before the box is. */
const OVERLAP = 0.3;

const FRAME = 16;

/** Layout box, unaffected by a running transform. */
function boxOf(child: HTMLElement): Box {
  return {
    left: child.offsetLeft,
    top: child.offsetTop,
    width: child.offsetWidth,
    height: child.offsetHeight,
  };
}

function timingOf(list: HTMLElement, movement: ListMovement[]): Timing {
  const style = getComputedStyle(list);
  const read = (name: string) => style.getPropertyValue(name).trim();

  const away: Keyframe = { opacity: 0 };
  if (movement.includes("rise"))
    away.translate = `0 ${read("--enter-distance") || "0.75rem"}`;
  if (movement.includes("scale")) away.scale = read("--enter-scale") || "0.95";
  if (movement.includes("blur"))
    away.filter = `blur(${read("--enter-blur") || "6px"})`;

  const easing = read("--ease-out") || "ease-out";
  const lasting = (name: string) =>
    milliseconds(read(name) || read("--duration-slow"));

  return {
    enter: { duration: lasting("--list-enter-duration"), easing },
    leave: { duration: lasting("--list-leave-duration"), easing },
    slide: {
      duration: lasting("--list-slide-duration"),
      easing: read("--list-slide-ease") || easing,
    },
    stagger: milliseconds(read("--stagger")),
    away,
  };
}

/** Where the running slides show the child now, as an offset from its box. */
function shownOffset(child: HTMLElement): [number, number] {
  const [x = "0", y = "0"] = getComputedStyle(child).translate.split(" ");
  return [Number.parseFloat(x) || 0, Number.parseFloat(y) || 0];
}

/** How far a clock has got at each frame, from 0 to 1. */
function progressByFrame(clock: Clock): number[] {
  const effect = new KeyframeEffect(null, null, { ...clock, fill: "both" });
  const probe = new Animation(effect);
  const frames = Math.ceil(clock.duration / FRAME);

  return Array.from({ length: frames + 1 }, (_, frame) => {
    probe.currentTime = Math.min(frame * FRAME, clock.duration);
    return effect.getComputedTiming().progress ?? 1;
  });
}

function overlaps(a: Box, b: Box): boolean {
  const shared = (start: "left" | "top", size: "width" | "height") =>
    Math.min(a[start] + a[size], b[start] + b[size]) -
    Math.max(a[start], b[start]);

  return (
    shared("left", "width") > OVERLAP * Math.min(a.width, b.width) &&
    shared("top", "height") > OVERLAP * Math.min(a.height, b.height)
  );
}

/** Milliseconds until every slide has left the place of `child`. */
function roomAfter(
  child: HTMLElement,
  sliding: HTMLElement[],
  clock: Clock,
): number {
  const place = boxOf(child);
  const moves = sliding.map((el) => ({
    box: boxOf(el),
    from: shownOffset(el),
  }));
  const progress = progressByFrame(clock);

  const last = progress.findLastIndex((done) =>
    moves.some(({ box, from: [x, y] }) =>
      overlaps(place, {
        ...box,
        left: box.left + x * (1 - done),
        top: box.top + y * (1 - done),
      }),
    ),
  );
  // The last frame is where everything comes to rest, so nothing is left to
  // wait for there.
  return last === progress.length - 1 ? 0 : (last + 1) * FRAME;
}

/** Starts animating `list`'s children. Returns the stop. */
export function listMotion(
  list: HTMLElement,
  options: ListMotionOptions = {},
): () => void {
  const movement = options.movement ?? ["scale"];
  const boxes = new WeakMap<Element, Box>();
  const ghosts = new Set<HTMLElement>();

  const children = () =>
    [...list.children].filter(
      (child): child is HTMLElement =>
        // A popover stands on its own place, not in the list.
        child instanceof HTMLElement && !child.popover && !ghosts.has(child),
    );

  const measure = () => {
    for (const child of children()) boxes.set(child, boxOf(child));
  };

  const leave = (child: HTMLElement, box: Box, t: Timing) => {
    ghosts.add(child);
    child.inert = true;
    child.setAttribute("aria-hidden", "true");
    Object.assign(child.style, {
      position: "absolute",
      left: `${box.left}px`,
      top: `${box.top}px`,
      width: `${box.width}px`,
      height: `${box.height}px`,
      margin: "0",
      pointerEvents: "none",
    });
    list.appendChild(child);
    const exit = child.animate([{}, t.away], { ...t.leave, fill: "forwards" });
    // Without its box, the observer takes this removal for one already done.
    const done = () => {
      boxes.delete(child);
      ghosts.delete(child);
      child.remove();
    };
    exit.finished.then(done, done);
  };

  const slide = (child: HTMLElement, was: Box, t: Timing) => {
    const now = boxOf(child);
    const x = was.left - now.left;
    const y = was.top - now.top;
    if (x === 0 && y === 0) return;
    const animation = child.animate(
      [{ translate: `${x}px ${y}px` }, { translate: "0 0" }],
      { ...t.slide, composite: "add" },
    );
    animation.id = SLIDE;
  };

  const changed = (records: MutationRecord[]) => {
    const added: HTMLElement[] = [];
    const removed: HTMLElement[] = [];
    for (const record of records) {
      for (const node of record.addedNodes)
        if (node instanceof HTMLElement && !ghosts.has(node)) added.push(node);
      for (const node of record.removedNodes)
        if (node instanceof HTMLElement && !ghosts.has(node))
          removed.push(node);
    }
    if (added.length === 0 && removed.length === 0) return;
    if (!motionAllowed()) {
      measure();
      return;
    }

    const t = timingOf(list, movement);
    const entering = new Set(
      added.filter((node) => node.parentNode === list && !boxes.has(node)),
    );
    for (const node of removed) {
      const box = boxes.get(node);
      if (box && node.parentNode !== list) leave(node, box, t);
    }

    const staying = children().filter((child) => !entering.has(child));
    for (const child of staying) {
      const was = boxes.get(child);
      if (was) slide(child, was, t);
    }

    const waitFor = (child: HTMLElement) =>
      options.waitForRoom
        ? Math.max(
            ghosts.size > 0 ? t.leave.duration : 0,
            roomAfter(child, staying, t.slide),
          )
        : 0;
    [...entering].forEach((child, i) => {
      child.animate([t.away, {}], {
        ...t.enter,
        delay: waitFor(child) + i * t.stagger,
        fill: "backwards",
      });
    });
    measure();
  };

  measure();
  const observer = new MutationObserver(changed);
  observer.observe(list, { childList: true });
  const resized = new ResizeObserver(measure);
  resized.observe(list);

  return () => {
    observer.disconnect();
    resized.disconnect();
    for (const ghost of ghosts) ghost.remove();
    ghosts.clear();
  };
}
