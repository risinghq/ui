// A slider whose filled part is a pill that holds the value in words, such as
// "3 days". The theme's pill-slider.css paints it.
//
// The markup, inside the root:
//   [data-slot="pill-slider-end"]    the last value, at the far end
//   [data-slot="pill-slider-pill"]   the filled part, as wide as the track
//     [data-slot="letters"]            drawn by letters.ts
//   [data-slot="pill-slider-grip"]   the mark at the pill's end
//   [data-slot="pill-slider-size"]   the widest label, for the smallest pill
//   <input type="range">             lies unseen on top and takes every input
// The root gets --at, from 0 to 1; --small, the smallest pill's width, which is
// also the thumb's; data-dragging while the pill follows a pointer; and
// data-falling while the value goes down.

import { letters } from "./letters.ts";

export type PillSliderOptions = {
  /** How far apart two values are. */
  step: number;
  /** Writes a value as text, such as "3 days". */
  format: (value: number) => string;
  /** Runs at each new value, also while the pill is dragged. */
  onValueChange?: (value: number) => void;
  /** Runs once the pointer lets go, or a key has moved it. */
  onValueCommit?: (value: number) => void;
};

export type PillSlider = {
  /** Moves the pill to `value`. It calls nothing back. */
  set: (value: number) => void;
  stop: () => void;
};

/** The value on the scale that is nearest to `value`. */
export function nearestStep(
  value: number,
  { min, max, step }: { min: number; max: number; step: number },
): number {
  // A range such as 0 to 10 in steps of 3 ends at 9. The small addition is for
  // steps such as 0.1, whose division falls just short.
  const last = Math.floor((max - min) / step + 1e-9);
  const count = Math.min(Math.max(Math.round((value - min) / step), 0), last);
  return Number((min + count * step).toFixed(10));
}

/** Where `value` lies between `min` and `max`, from 0 to 1. */
export function placeOf(value: number, min: number, max: number): number {
  return max > min ? Math.min(Math.max((value - min) / (max - min), 0), 1) : 0;
}

/** Starts the slider in `root`. `read` returns the options as they are now. */
export function pillSlider(
  root: HTMLElement,
  read: () => PillSliderOptions,
): PillSlider {
  const input = root.querySelector<HTMLInputElement>('input[type="range"]')!;
  const size = root.querySelector<HTMLElement>(
    '[data-slot="pill-slider-size"]',
  )!;
  const text = letters(
    root.querySelector<HTMLElement>('[data-slot="letters"]')!,
  );
  const controller = new AbortController();

  const scale = () => ({
    min: Number(input.min),
    max: Number(input.max),
    step: read().step,
  });
  let value = nearestStep(input.valueAsNumber, scale());
  let committed = value;
  let isHeld = false;
  let drag = new AbortController();

  /** Puts the pill at `exact`, which lies between two values in a drag. */
  function place(exact: number) {
    const { min, max } = scale();
    root.style.setProperty("--at", String(placeOf(exact, min, max)));
  }

  function name(next: number) {
    const label = read().format(next);
    root.toggleAttribute("data-falling", next < value);
    value = next;
    text.set(label);
    input.setAttribute("aria-valuetext", label);
  }

  function rest(next: number) {
    input.step = String(read().step);
    input.value = String(next);
    place(next);
  }

  function commit() {
    if (value === committed) return;
    committed = value;
    read().onValueCommit?.(value);
  }

  /** Ends a drag: the pill goes from the pointer to the value it names. */
  function release() {
    if (!isHeld) return;
    isHeld = false;
    root.removeAttribute("data-dragging");
    rest(value);
    commit();
  }

  /** Follows one pointer until it lets go. */
  function hold(event: PointerEvent) {
    if (event.button !== 0 || input.disabled) return;
    isHeld = true;
    // The thumb follows the pointer between two values, and keeps to them
    // again once let go. Keys always move by the step.
    input.step = "any";

    drag = new AbortController();
    const options = { signal: drag.signal };
    const { pointerId } = event;
    const follow = (move: PointerEvent) => {
      if (move.pointerId === pointerId) root.setAttribute("data-dragging", "");
    };
    const end = (up: PointerEvent) => {
      if (up.pointerId !== pointerId) return;
      drag.abort();
      release();
    };

    // It runs before the input's own event, so the first move is a drag.
    input.addEventListener("pointermove", follow, options);
    window.addEventListener("pointerup", end, options);
    window.addEventListener("pointercancel", end, options);
  }

  function change() {
    const next = nearestStep(input.valueAsNumber, scale());
    place(isHeld ? input.valueAsNumber : next);
    if (next === value) return;
    name(next);
    read().onValueChange?.(next);
  }

  function set(to: number) {
    // A parent that echoes the value back must not pull the pill off a pointer.
    if (isHeld) return;
    const next = nearestStep(to, scale());
    name(next);
    rest(next);
    committed = next;
  }

  const measuring = new ResizeObserver(() => {
    root.style.setProperty("--small", `${size.offsetWidth}px`);
    root.setAttribute("data-ready", "");
  });
  measuring.observe(size);

  text.write(read().format(value));
  input.setAttribute("aria-valuetext", read().format(value));
  rest(value);

  const options = { signal: controller.signal };
  const reset = () => queueMicrotask(() => set(Number(input.defaultValue)));
  input.addEventListener("pointerdown", hold, options);
  input.addEventListener("input", change, options);
  input.addEventListener("change", () => !isHeld && commit(), options);
  input.form?.addEventListener("reset", reset, options);

  return {
    set,
    stop() {
      controller.abort();
      drag.abort();
      measuring.disconnect();
      root.removeAttribute("data-ready");
      root.removeAttribute("data-dragging");
    },
  };
}
