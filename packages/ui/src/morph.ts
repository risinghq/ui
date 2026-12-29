// One box that shows one of several views. When the view changes, the box
// moves from the size on screen to the size of the new view, and an element
// both views share flies from its old place to its new one. The theme's
// morph.css swaps the rest of the contents.
//
// The root [data-slot="morph"] names its view in data-view and holds every
// [data-slot="morph-view"], named by data-name. The shown one carries
// data-active and the others are inert. A shared element carries the same
// data-share in both views, and data-flying while it crosses. With data-carry
// on the root, both views travel along with the last one they share.
//
// At rest the box has no size of its own, so it follows its contents and the
// page. A change half-way goes on from the frame on screen. Timing comes from
// the root, read after the change, so each view may set its own:
// --morph-duration and --morph-ease, which morph.css reads into --_duration and
// --_ease with their defaults.

import { milliseconds } from "./css-time.ts";
import { motionAllowed } from "./motion.ts";

type Size = { width: number; height: number };

const RESIZE = "rising-morph";
const FLIGHT = "rising-morph-flight";
const FOCUSABLE =
  'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

/** What fills its box; anything else, such as text, keeps its proportions. */
const PICTURE = "img, picture, video, canvas";

function sizeOf(el: Element): Size {
  const { width, height } = getComputedStyle(el);
  return { width: Number.parseFloat(width), height: Number.parseFloat(height) };
}

const inPixels = ({ width, height }: Size) => ({
  width: `${width}px`,
  height: `${height}px`,
});

function release(view: HTMLElement) {
  view.style.width = "";
  view.style.height = "";
}

function moveOf(el: Element, id: string): Animation | undefined {
  return el.getAnimations().find((animation) => animation.id === id);
}

function timingOf(root: Element): KeyframeAnimationOptions {
  const style = getComputedStyle(root);
  return {
    duration: milliseconds(style.getPropertyValue("--_duration")),
    easing: style.getPropertyValue("--_ease").trim() || "ease-out",
  };
}

/** The frame that shows `el`, whose own box is `to`, over the box `from`. */
function flightStart(el: Element, from: DOMRect, to: DOMRect): Keyframe {
  const down = from.height / to.height;
  const across = el.matches(PICTURE) ? from.width / to.width : down;
  return {
    transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${across}, ${down})`,
  };
}

/** An element both views share: where it was seen last, and its colours. */
type Flight = {
  el: HTMLElement;
  twin: HTMLElement;
  from: DOMRect;
  look: Keyframe;
};

const pairOf = ({ el, twin }: Flight) => [el, twin];

const offset = (own: DOMRect, shown: DOMRect): Keyframe => ({
  transform: `translate(${shown.left - own.left}px, ${shown.top - own.top}px)`,
});

/** Moves `el` between two frames. What `to` leaves out ends as it rests. */
function glide(
  el: Element,
  from: Keyframe,
  to: Keyframe,
  timing: KeyframeAnimationOptions,
) {
  el.animate([from, to], timing).id = FLIGHT;
}

/** Starts the box in `root`. Returns the teardown. */
export function morph(root: HTMLElement): () => void {
  const active = () =>
    root.querySelector<HTMLElement>(
      ':scope > [data-slot="morph-view"][data-active]',
    );

  let view = active();
  let boxSize = sizeOf(root);
  let viewSize = view ? sizeOf(view) : boxSize;

  function measure() {
    if (moveOf(root, RESIZE) || !view) return;
    boxSize = sizeOf(root);
    viewSize = sizeOf(view);
  }

  function land() {
    for (const el of root.querySelectorAll<HTMLElement>("[data-flying]"))
      delete el.dataset.flying;
  }

  function settle() {
    delete root.dataset.morphing;
    land();
    for (const el of root.querySelectorAll<HTMLElement>(
      ':scope > [data-slot="morph-view"]',
    ))
      release(el);
    measure();
  }

  /** Moves the box to the size `next` gives it, both views held at theirs. */
  function resize(previous: HTMLElement, next: HTMLElement) {
    const running = moveOf(root, RESIZE);
    const from = running ? sizeOf(root) : boxSize;
    running?.cancel();

    delete root.dataset.morphing;
    release(next);
    Object.assign(previous.style, inPixels(viewSize));
    boxSize = sizeOf(root);
    viewSize = sizeOf(next);

    Object.assign(next.style, inPixels(viewSize));
    root.dataset.morphing = "";
    const move = root.animate(
      [inPixels(from), inPixels(boxSize)],
      timingOf(root),
    );
    move.id = RESIZE;
    move.onfinish = settle;
  }

  /** Call once the box is back at its first frame: places are read there. */
  function fly(previous: HTMLElement, next: HTMLElement) {
    const timing = timingOf(root);
    const flights: Flight[] = [
      ...next.querySelectorAll<HTMLElement>("[data-share]"),
    ].flatMap((el) => {
      const name = CSS.escape(el.dataset.share!);
      const twin = previous.querySelector<HTMLElement>(
        `[data-share="${name}"]`,
      );
      if (!twin) return [];
      const from = twin.getBoundingClientRect();
      const { color, backgroundColor } = getComputedStyle(twin);
      const look = { color, backgroundColor };
      return from.height ? [{ el, twin, from, look }] : [];
    });

    land();
    for (const moving of [previous, next, ...flights.flatMap(pairOf)])
      moveOf(moving, FLIGHT)?.cancel();
    for (const el of flights.flatMap(pairOf)) el.dataset.flying = "";

    if (flights.length && "carry" in root.dataset)
      return carry(previous, next, flights, timing);

    for (const { el, from, look } of flights) {
      const to = el.getBoundingClientRect();
      if (to.height)
        glide(el, { ...flightStart(el, from, to), ...look }, {}, timing);
    }
  }

  /**
   * Moves both views whole, along with the last element they share. The others
   * fly within the moving view: what it adds to their way is taken off first.
   */
  function carry(
    previous: HTMLElement,
    next: HTMLElement,
    flights: Flight[],
    timing: KeyframeAnimationOptions,
  ) {
    const { el: lead, twin, from: start } = flights.at(-1)!;
    const end = lead.getBoundingClientRect();
    const old = twin.getBoundingClientRect();

    for (const { el, from, look } of flights) {
      const within = new DOMRect(
        from.x - (start.x - end.x),
        from.y - (start.y - end.y),
        from.width,
        from.height,
      );
      const frame = flightStart(el, within, el.getBoundingClientRect());
      glide(el, { ...frame, ...look }, {}, timing);
    }
    glide(next, offset(end, start), {}, timing);
    glide(previous, offset(old, start), offset(old, end), timing);
  }

  function changed() {
    const previous = view;
    const next = active();
    if (!next || next === previous) return;

    // An inert view has let go of the focus by now, so the body has it.
    const lostFocus =
      hadFocus &&
      (document.activeElement === document.body ||
        previous?.contains(document.activeElement));
    view = next;
    sizes.disconnect();
    sizes.observe(next);

    if (previous && motionAllowed()) {
      resize(previous, next);
      fly(previous, next);
    } else {
      moveOf(root, RESIZE)?.cancel();
      settle();
    }

    if (lostFocus)
      next
        .querySelector<HTMLElement>(FOCUSABLE)
        ?.focus({ preventScroll: true });
  }

  // Whether the focus was in the box, kept because the change itself drops it.
  let hadFocus = root.contains(document.activeElement);
  const listening = new AbortController();
  document.addEventListener(
    "focusin",
    (event) => (hadFocus = root.contains(event.target as Node)),
    { signal: listening.signal },
  );
  document.addEventListener(
    "pointerdown",
    (event) => {
      if (!root.contains(event.target as Node)) hadFocus = false;
    },
    { signal: listening.signal },
  );

  const views = new MutationObserver(changed);
  views.observe(root, { attributeFilter: ["data-view"] });
  const sizes = new ResizeObserver(measure);
  if (view) sizes.observe(view);

  return () => {
    listening.abort();
    views.disconnect();
    sizes.disconnect();
    moveOf(root, RESIZE)?.cancel();
    settle();
  };
}
