// Animates a list as its children change: a new child enters, a removed child
// leaves from where it stood, and a child that moved slides from its old place.
// It watches the DOM, so whatever renders the list keeps owning it.
//
// A removed child is put back, out of flow and inert, until its exit ends.
// Offsets and the put-back child share one containing block, so the list need
// not be positioned. A child that a framework moves is removed and added in one
// batch; it is still in the list when the batch arrives, so it slides.
//
// Timing comes from the theme's tokens on the list: --duration-slow and
// --ease-out, --stagger between children that enter together, and
// --enter-distance, --enter-scale and --enter-blur for the movement. Nothing
// animates under reduced motion or data-motion="off".

import { motionAllowed } from "./motion.ts";

export type ListMovement = "rise" | "scale" | "blur";

export type ListMotionOptions = {
  /** How a child enters and leaves, besides fading. Defaults to ["scale"]. */
  movement?: ListMovement[];
};

type Box = { left: number; top: number; width: number; height: number };

type Timing = {
  duration: number;
  easing: string;
  stagger: number;
  /** The state a child enters from and leaves to. */
  away: Keyframe;
};

const SLIDE = "rising-flip";

/** Layout box, unaffected by a running transform. */
function boxOf(child: HTMLElement): Box {
  return {
    left: child.offsetLeft,
    top: child.offsetTop,
    width: child.offsetWidth,
    height: child.offsetHeight,
  };
}

function milliseconds(value: string): number {
  const n = Number.parseFloat(value);
  if (Number.isNaN(n)) return 0;
  return value.endsWith("ms") ? n : n * 1000;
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
  return {
    duration: milliseconds(read("--duration-slow")),
    easing: read("--ease-out") || "ease-out",
    stagger: milliseconds(read("--stagger")),
    away,
  };
}

/** Where a running slide shows the child now, as an offset from its box. */
function shownOffset(child: HTMLElement): [number, number] {
  const [x = "0", y = "0"] = getComputedStyle(child).translate.split(" ");
  return [Number.parseFloat(x) || 0, Number.parseFloat(y) || 0];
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
        child instanceof HTMLElement && !ghosts.has(child),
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
    list.append(child);
    const exit = child.animate([{}, t.away], {
      duration: t.duration,
      easing: t.easing,
      fill: "forwards",
    });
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
    const [shownX, shownY] = shownOffset(child);
    const x = was.left - now.left + shownX;
    const y = was.top - now.top + shownY;
    if (x === 0 && y === 0) return;
    for (const running of child.getAnimations())
      if (running.id === SLIDE) running.cancel();
    const animation = child.animate(
      [{ translate: `${x}px ${y}px` }, { translate: "0 0" }],
      { duration: t.duration, easing: t.easing },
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
    for (const child of children()) {
      const was = boxes.get(child);
      if (was && !entering.has(child)) slide(child, was, t);
    }
    [...entering].forEach((child, i) => {
      child.animate([t.away, {}], {
        duration: t.duration,
        easing: t.easing,
        delay: i * t.stagger,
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
