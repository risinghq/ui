// A slider whose ruler slides under a fixed needle. A drag takes the ruler
// along, a throw lets it coast to a tick, and a press on a tick brings it to
// the needle. The theme's tick-slider.css paints it.
//
// The markup, inside the root:
//   [data-slot="tick-slider-flag"]   the needle's head
//     [data-slot="letters"]            the value, drawn by letters.ts
//   svg[data-slot="tick-slider-ruler"]  one unit is the space of two ticks
//     path[data-slot="tick-slider-ticks"]
//   <input type="range">             lies unseen, for keys and forms
// The root gets data-dragging, and data-falling while the value goes down.

import { milliseconds } from "./css-time.ts";
import { letters } from "./letters.ts";
import { motionAllowed } from "./motion.ts";
import { nearestStep } from "./pill-slider.ts";

export type TickSliderOptions = {
  /** Writes a value as text. */
  format: (value: number) => string;
  /** Runs at each new value, also while the ruler is dragged. */
  onValueChange?: (value: number) => void;
  /** Runs once the pointer lets go, or a key has moved it. */
  onValueCommit?: (value: number) => void;
};

export type TickSlider = {
  /** Moves the ruler to `value`. It calls nothing back. */
  set: (value: number) => void;
  stop: () => void;
};

/** Below this many px a press is still on one tick. */
const SLOP = 5;

/** The moves in this many ms before the release give its speed. */
const SPEED_WINDOW = 80;

/** How far past the ends the ruler can be pulled, in ticks. */
const GIVE = 0.45;

/** Closer than this, in ticks, it has arrived. */
const STILL = 0.004;

/** The longest time between two frames that is drawn as one, in ms. */
const LONGEST_FRAME = 64;

type Look = {
  /** A tick's height at the needle, and how much lower each next one is. */
  tall: number;
  fall: number;
  low: number;
  /** How long the ruler takes to close most of the way, in ms. */
  follow: number;
  coast: number;
  /** The same for the tallest tick, which trails the needle. */
  trail: number;
};

/** Where `at` is after `elapsed` ms, on its way to `to`. */
export function closer(
  at: number,
  to: number,
  elapsed: number,
  time: number,
): number {
  return time > 0 ? to + (at - to) * Math.exp(-elapsed / time) : to;
}

/** The ticks from `first` to `last` as an SVG path that stands on y = 0. */
export function ticksPath(
  place: number,
  peak: number,
  [first, last]: [number, number],
  { tall, fall, low }: Pick<Look, "tall" | "fall" | "low">,
  way: 1 | -1,
): string {
  let path = "";
  for (let i = first; i <= last; i++) {
    const height = Math.max(tall - Math.abs(i - peak) * fall, low);
    path += `M${((i - place) * way).toFixed(3)} 0V${(-height).toFixed(3)}`;
  }
  return path;
}

/** Runs the slider in `root`. */
export function tickSlider(
  root: HTMLElement,
  read: () => TickSliderOptions,
): TickSlider {
  const find = <T extends Element>(selector: string) =>
    root.querySelector<T>(selector)!;
  const input = find<HTMLInputElement>('input[type="range"]');
  const ruler = find<SVGSVGElement>('[data-slot="tick-slider-ruler"]');
  const ticks = find<SVGPathElement>('[data-slot="tick-slider-ticks"]');
  const text = letters(find<HTMLElement>('[data-slot="letters"]'));
  const listening = new AbortController();
  const options = { signal: listening.signal };

  const scale = () => ({
    min: Number(input.min),
    max: Number(input.max),
    step: Number(input.step) || 1,
  });
  const indexOf = (of: number) => (of - scale().min) / scale().step;
  const lastIndex = () => Math.floor(indexOf(scale().max) + 1e-9);
  const valueAt = (index: number) =>
    nearestStep(scale().min + index * scale().step, scale());

  let value = nearestStep(input.valueAsNumber, scale());
  let committed = value;
  /** All in ticks: where the ruler is, where it goes, and its tallest tick. */
  let place = indexOf(value);
  let target = place;
  let peak = place;
  let look: Look;
  let reach = 0;
  let pitch = 1;
  let way: 1 | -1 = 1;
  let frame = 0;
  let last = 0;
  let drag:
    | { id: number; x: number; from: number; isMoving: boolean }
    | undefined;
  let recent: { x: number; time: number }[] = [];

  function measure() {
    const style = getComputedStyle(root);
    const number = (name: string) => Number(style.getPropertyValue(name));
    const time = (name: string) => milliseconds(style.getPropertyValue(name));
    look = {
      tall: number("--_tall"),
      fall: number("--_fall"),
      low: number("--_low"),
      follow: time("--_follow"),
      coast: time("--_coast"),
      trail: time("--_trail"),
    };
    pitch = ruler.getBoundingClientRect().width || 1;
    reach = root.offsetWidth / 2 / pitch + 1;
    way = style.direction === "rtl" ? -1 : 1;
    draw();
  }

  function draw() {
    const seen: [number, number] = [
      Math.max(Math.ceil(place - reach), 0),
      Math.min(Math.floor(place + reach), lastIndex()),
    ];
    ticks.setAttribute("d", ticksPath(place, peak, seen, look, way));
  }

  function next(now: number) {
    const elapsed = Math.min(now - last, LONGEST_FRAME);
    last = now;
    place = closer(place, target, elapsed, drag ? look.follow : look.coast);
    peak = closer(peak, place, elapsed, look.trail);
    const isStill =
      Math.abs(place - target) < STILL && Math.abs(peak - place) < STILL;
    if (isStill) place = peak = target;
    draw();
    frame = isStill ? 0 : requestAnimationFrame(next);
  }

  function goTo(index: number) {
    target = index;
    if (!motionAllowed()) {
      place = peak = index;
      return draw();
    }
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(next);
  }

  function adopt(to: number) {
    if (to === value) return false;
    const label = read().format(to);
    root.toggleAttribute("data-falling", to < value);
    value = to;
    input.value = String(to);
    input.setAttribute("aria-valuetext", label);
    text.set(label);
    return true;
  }

  function pick(to: number) {
    if (adopt(to)) read().onValueChange?.(to);
  }

  function commit() {
    if (value === committed) return;
    committed = value;
    read().onValueCommit?.(value);
  }

  const inRange = (index: number, give = 0) =>
    Math.min(Math.max(index, -give), lastIndex() + give);

  function grab(event: PointerEvent) {
    if (!event.isPrimary || event.button !== 0 || input.disabled) return;
    // Text under the finger would be selected, and the input lose its focus.
    event.preventDefault();
    input.focus({ preventScroll: true, focusVisible: false } as FocusOptions);
    measure();
    drag = {
      id: event.pointerId,
      x: event.clientX,
      from: place,
      isMoving: false,
    };
    recent = [{ x: event.clientX, time: event.timeStamp }];
    root.setPointerCapture(event.pointerId);
    // A press catches a ruler that coasts.
    goTo(place);
  }

  function move(event: PointerEvent) {
    if (event.pointerId !== drag?.id) return;
    const moved = event.clientX - drag.x;
    if (!drag.isMoving && Math.abs(moved) < SLOP) return;
    drag.isMoving = true;
    root.setAttribute("data-dragging", "");
    recent = recent.filter(({ time }) => event.timeStamp - time < SPEED_WINDOW);
    recent.push({ x: event.clientX, time: event.timeStamp });

    const index = drag.from - (moved / pitch) * way;
    goTo(inRange(index, GIVE));
    pick(valueAt(inRange(index)));
  }

  /** How far the ruler still runs once let go, in ticks. */
  function throwOf(event: PointerEvent) {
    const from = recent.find(
      ({ time }) => event.timeStamp - time < SPEED_WINDOW,
    );
    const elapsed = from ? event.timeStamp - from.time : 0;
    if (!elapsed) return 0;
    const speed = (event.clientX - from!.x) / elapsed / pitch;
    return -speed * way * look.coast;
  }

  function release(event: PointerEvent) {
    if (event.pointerId !== drag?.id) return;
    const { isMoving } = drag;
    drag = undefined;
    root.removeAttribute("data-dragging");

    const middle = root.getBoundingClientRect().left + root.offsetWidth / 2;
    const pressed = place + ((event.clientX - middle) / pitch) * way;
    const isCancelled = event.type === "pointercancel";
    const end = isMoving || isCancelled ? target + throwOf(event) : pressed;
    pick(valueAt(inRange(end)));
    goTo(indexOf(value));
    commit();
  }

  function change() {
    pick(nearestStep(input.valueAsNumber, scale()));
    goTo(indexOf(value));
  }

  function set(to: number) {
    // A parent that echoes the value back must not pull the ruler off a hand.
    if (drag) return;
    adopt(nearestStep(to, scale()));
    committed = value;
    goTo(indexOf(value));
  }

  text.write(read().format(value));
  input.setAttribute("aria-valuetext", read().format(value));
  measure();
  const sizes = new ResizeObserver(measure);
  sizes.observe(root);

  const reset = () => queueMicrotask(() => set(Number(input.defaultValue)));
  root.addEventListener("pointerdown", grab, options);
  root.addEventListener("pointermove", move, options);
  root.addEventListener("pointerup", release, options);
  root.addEventListener("pointercancel", release, options);
  input.addEventListener("input", change, options);
  input.addEventListener("change", commit, options);
  input.form?.addEventListener("reset", reset, options);
  root.setAttribute("data-ready", "");

  return {
    set,
    stop() {
      listening.abort();
      sizes.disconnect();
      cancelAnimationFrame(frame);
      root.removeAttribute("data-ready");
      root.removeAttribute("data-dragging");
    },
  };
}
