// Moves a component between two layouts of the same elements. The component
// flips one attribute on its root and its CSS places the elements anew; this
// slides each of them from where it was shown and grows the root to its new
// height. A flip half-way continues from the frame on screen.
//
// Timing comes from the root, read after the flip, so each layout may set its
// own: --layout-duration (or --duration-slow) and --ease-out. Nothing animates
// under reduced motion or data-motion="off".

import { motionAllowed } from "./motion.ts";

export type LayoutMotionOptions = {
  /** The attribute on the root whose change means a new layout. */
  attribute: string;
  /** Selects the elements both layouts show. */
  moving: string;
  /**
   * An element only one layout shows, and the moving element it leaves from.
   * Its selector names that layout, or it would also slide on the way out.
   */
  arrival?: { element: string; from: string };
};

type Point = { x: number; y: number };

const MOVE = "rising-layout";

function milliseconds(value: string): number {
  const n = Number.parseFloat(value);
  if (Number.isNaN(n)) return 0;
  return value.endsWith("ms") ? n : n * 1000;
}

function running(el: Element): Animation | undefined {
  return el.getAnimations().find((animation) => animation.id === MOVE);
}

/** Where a running move shows `el`, as an offset from its layout place. */
function shownOffset(el: Element): Point {
  if (!running(el)) return { x: 0, y: 0 };
  const [x = "0", y = "0"] = getComputedStyle(el).translate.split(" ");
  return { x: Number.parseFloat(x) || 0, y: Number.parseFloat(y) || 0 };
}

/** The layout place of `el` in `root`, unaffected by a running move. */
function placeOf(el: Element, root: Element): Point {
  const box = el.getBoundingClientRect();
  const frame = root.getBoundingClientRect();
  const shown = shownOffset(el);
  return {
    x: box.left - frame.left - shown.x,
    y: box.top - frame.top - shown.y,
  };
}

/** Starts animating the layouts of `root`. Returns the stop. */
export function layoutMotion(
  root: HTMLElement,
  options: LayoutMotionOptions,
): () => void {
  let places = new Map<Element, Point>();
  let height = 0;

  const moving = () => [...root.querySelectorAll(options.moving)];

  const measure = () => {
    places = new Map(moving().map((el) => [el, placeOf(el, root)]));
    if (!running(root)) height = root.offsetHeight;
  };

  const play = (el: Element, frames: Keyframe[]) => {
    const style = getComputedStyle(root);
    const read = (name: string) => style.getPropertyValue(name).trim();
    const animation = el.animate(frames, {
      duration: milliseconds(
        read("--layout-duration") || read("--duration-slow"),
      ),
      easing: read("--ease-out") || "ease-out",
    });
    animation.id = MOVE;
    return animation;
  };

  const slide = (el: Element, from: Point) => {
    running(el)?.cancel();
    const to = placeOf(el, root);
    const x = from.x - to.x;
    const y = from.y - to.y;
    if (x !== 0 || y !== 0)
      play(el, [{ translate: `${x}px ${y}px` }, { translate: "0px 0px" }]);
  };

  const shownPlace = (el: Element): Point | undefined => {
    const place = places.get(el);
    if (!place) return undefined;
    const offset = shownOffset(el);
    return { x: place.x + offset.x, y: place.y + offset.y };
  };

  const changed = () => {
    if (!motionAllowed()) {
      measure();
      return;
    }

    const elements = moving();
    const from = elements.map(shownPlace);
    const source = options.arrival && root.querySelector(options.arrival.from);
    const departure = source ? shownPlace(source) : undefined;

    const resize = running(root);
    const shownHeight = resize ? root.offsetHeight : height;
    resize?.cancel();
    height = root.offsetHeight;
    if (shownHeight !== height)
      play(root, [{ height: `${shownHeight}px` }, { height: `${height}px` }]);

    elements.forEach((el, i) => {
      const start = from[i];
      if (start) slide(el, start);
    });
    const arriving =
      options.arrival && root.querySelector(options.arrival.element);
    if (arriving && departure) slide(arriving, departure);

    measure();
  };

  measure();
  const flipped = new MutationObserver(changed);
  flipped.observe(root, { attributeFilter: [options.attribute] });
  // The root answers to its own width and content, a moving element to its text.
  const resized = new ResizeObserver(measure);
  resized.observe(root);
  for (const el of moving()) resized.observe(el);

  return () => {
    flipped.disconnect();
    resized.disconnect();
  };
}
