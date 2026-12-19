// A number ticker's behaviour, for any framework's markup: once the number is
// half on screen it counts from `from` up to its value, then stops. The markup
// already shows the final value, so a page without script, or with motion off,
// reads the number as it is.
//
// The markup, inside the root:
//   [data-slot="ticker-value"]  aria-hidden; the text this rewrites
// A visually hidden sibling carries the value for assistive tech, which would
// otherwise read the count mid-flight.

import { motionAllowed } from "./motion.ts";

export type TickerOptions = {
  /** Where the count starts. Defaults to 0. */
  from?: number;
  /** Milliseconds the count takes. Defaults to 1200. */
  duration?: number;
  /** Formats each step; must match the markup's final value. */
  format?: Intl.NumberFormat;
};

/** `format` with the fraction digits it gives `value`, for the steps between. */
function steady(format: Intl.NumberFormat, value: number): Intl.NumberFormat {
  const fraction = format
    .formatToParts(value)
    .find((part) => part.type === "fraction");
  const digits = fraction?.value.length ?? 0;
  const { locale, ...options } = format.resolvedOptions();
  return new Intl.NumberFormat(locale, {
    ...options,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  } as Intl.NumberFormatOptions);
}

/** Starts the ticker in `root` counting to `value`. Returns the teardown. */
export function ticker(
  root: HTMLElement,
  value: number,
  {
    from = 0,
    duration = 1200,
    format = new Intl.NumberFormat(),
  }: TickerOptions = {},
): () => void {
  const text = root.querySelector<HTMLElement>('[data-slot="ticker-value"]');
  if (!text) return () => {};
  const whole = Number.isInteger(value) && Number.isInteger(from);
  let frame = 0;

  function finish() {
    cancelAnimationFrame(frame);
    text!.textContent = format.format(value);
    root.style.removeProperty("min-inline-size");
  }

  function count(start: number) {
    // Holds the final width, so the line does not reflow as digits change.
    // The final text is measured and replaced before the next paint.
    text!.textContent = format.format(value);
    root.style.minInlineSize = `${root.getBoundingClientRect().width}px`;
    const steps = steady(format, value);
    const step = (now: number) => {
      // A frame's timestamp can predate the `start` read during that frame.
      const t = Math.min(1, Math.max(0, (now - start) / duration));
      if (t === 1) return finish();
      const eased = 1 - (1 - t) ** 3;
      const n = from + (value - from) * eased;
      text!.textContent = steps.format(whole ? Math.round(n) : n);
      frame = requestAnimationFrame(step);
    };
    step(start);
  }

  let first = true;
  const seen = new IntersectionObserver(
    (entries) => {
      const ratio = entries.at(-1)?.intersectionRatio ?? 0;
      const wasFirst = first;
      first = false;
      if (!motionAllowed()) return seen.disconnect();
      // Off screen at the start, the count's first frame is written unseen.
      if (wasFirst && ratio === 0) text.textContent = format.format(from);
      if (ratio < 0.5) return;
      seen.disconnect();
      count(performance.now());
    },
    { threshold: [0, 0.5] },
  );
  seen.observe(root);

  return () => {
    seen.disconnect();
    finish();
  };
}
