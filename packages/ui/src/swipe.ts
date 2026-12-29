// Drags an element toward an edge to throw it away. While the pointer is down
// the element follows it; on release the distance or the speed decides.

export type Direction = "up" | "down" | "left" | "right";

export type Swipe = {
  /** The ways out. A move any other way meets resistance. */
  directions: () => readonly Direction[];
  /** How far, in px, a slow drag has to go. */
  threshold: () => number;
  /** False leaves the press to something else, such as text selection. */
  accepts?: (event: PointerEvent) => boolean;
  onMove: (x: number, y: number) => void;
  /** The way it was thrown, or null when it goes back to rest. */
  onEnd: (direction: Direction | null) => void;
};

/** Below this many px a press may still be a tap. */
const SLOP = 8;

/** Px per ms at release that throws whatever the distance. */
const FLICK = 0.4;

/** The moves in this many ms before the release give its speed. A finger that
 * rested first has none. */
const SPEED_WINDOW = 100;

type Point = { x: number; y: number; time: number };
type Axis = "x" | "y";

const pointOf = (event: PointerEvent): Point => ({
  x: event.clientX,
  y: event.clientY,
  time: event.timeStamp,
});

const wayOf = (axis: Axis, distance: number): Direction => {
  if (axis === "x") return distance < 0 ? "left" : "right";
  return distance < 0 ? "up" : "down";
};

const resist = (distance: number) =>
  Math.sign(distance) * 4 * Math.log1p(Math.abs(distance) / 4);

/** Whether content under the finger still scrolls this way, which comes before
 * a swipe. */
function scrollsFirst(from: Element, root: Element, way: Direction): boolean {
  for (let el: Element | null = from; el; el = el.parentElement) {
    const { scrollTop, scrollLeft, scrollHeight, clientHeight } = el;
    const { scrollWidth, clientWidth } = el;
    const room = {
      down: scrollTop,
      up: scrollHeight - clientHeight - scrollTop,
      right: scrollLeft,
      left: scrollWidth - clientWidth - scrollLeft,
    }[way];
    const { overflowX, overflowY } = getComputedStyle(el);
    const overflow = way === "up" || way === "down" ? overflowY : overflowX;
    if (room > 1 && /auto|scroll/.test(overflow)) return true;
    if (el === root) return false;
  }
  return false;
}

/** The click that ends a drag is not a press. Many drags send none, so the
 * guard goes at once. */
function ignoreNextClick() {
  const stop = (event: Event) => {
    event.preventDefault();
    event.stopPropagation();
  };
  addEventListener("click", stop, { capture: true, once: true });
  setTimeout(() => removeEventListener("click", stop, { capture: true }), 0);
}

export function swipe(el: HTMLElement, options: Swipe): () => void {
  const events = new AbortController();
  const { signal } = events;
  let start: Point | undefined;
  /** The pointer that pressed. A second finger moves and lifts beside it. */
  let held: number | undefined;
  let recent: Point[] = [];
  let axis: Axis | undefined;
  /** Where a drag that catches the element in motion takes it up. */
  let caught = { x: 0, y: 0 };

  function distance(point: Point) {
    const raw = axis === "x" ? point.x - start!.x : point.y - start!.y;
    const total = raw + caught[axis!];
    const isFree = options.directions().includes(wayOf(axis!, total));
    return isFree ? total : resist(total);
  }

  function decide(event: PointerEvent, point: Point) {
    const x = point.x - start!.x;
    const y = point.y - start!.y;
    if (Math.hypot(x, y) < SLOP) return;

    const picked: Axis = Math.abs(x) > Math.abs(y) ? "x" : "y";
    const way = wayOf(picked, picked === "x" ? x : y);
    const isOurs =
      options.directions().includes(way) &&
      !scrollsFirst(event.target as Element, el, way);
    if (!isOurs) {
      start = undefined;
      return;
    }

    const { m41, m42 } = new DOMMatrix(getComputedStyle(el).transform);
    caught = { x: m41, y: m42 };
    axis = picked;
    el.setPointerCapture(event.pointerId);
  }

  function grab(event: PointerEvent) {
    if (!event.isPrimary || event.button !== 0) return;
    if (options.accepts && !options.accepts(event)) return;

    start = pointOf(event);
    held = event.pointerId;
    recent = [start];
  }

  function follow(event: PointerEvent) {
    if (!start || event.pointerId !== held) return;
    const point = pointOf(event);
    recent = recent.filter(({ time }) => point.time - time < SPEED_WINDOW);
    recent.push(point);
    if (!axis) decide(event, point);
    if (!axis) return;

    const moved = distance(point);
    options.onMove(axis === "x" ? moved : 0, axis === "y" ? moved : 0);
  }

  function thrown(end: Point): Direction | null {
    const moved = distance(end);
    const way = wayOf(axis!, moved);
    if (!options.directions().includes(way)) return null;

    const from = recent.find(({ time }) => end.time - time < SPEED_WINDOW);
    const elapsed = end.time - (from?.time ?? end.time);
    const speed = elapsed ? (end[axis!] - from![axis!]) / elapsed : 0;
    const isFlick = Math.abs(speed) >= FLICK && wayOf(axis!, speed) === way;
    return isFlick || Math.abs(moved) >= options.threshold() ? way : null;
  }

  function release(event: PointerEvent) {
    if (event.pointerId !== held) return;
    const isDrag = start && axis;
    const way =
      isDrag && event.type === "pointerup" ? thrown(pointOf(event)) : null;
    start = undefined;
    axis = undefined;
    if (!isDrag) return;

    ignoreNextClick();
    options.onEnd(way);
  }

  el.addEventListener("pointerdown", grab, { signal });
  el.addEventListener("pointermove", follow, { signal });
  el.addEventListener("pointerup", release, { signal });
  el.addEventListener("pointercancel", release, { signal });
  // Or the browser takes the touch to scroll and cancels the pointer.
  el.addEventListener("touchmove", (event) => axis && event.preventDefault(), {
    signal,
    passive: false,
  });
  // Or a mouse lifts the picture or the link under it and cancels the pointer.
  el.addEventListener("dragstart", (event) => start && event.preventDefault(), {
    signal,
  });

  return () => events.abort();
}
