// A marquee that measures its content, painted by the theme's marquee.css.
// The behaviour is @risinghq/ui/marquee.

import { marquee } from "@risinghq/ui/marquee";

import "@risinghq/ui/theme/marquee.css";
import type { JSX } from "@solidjs/web";
import { createEffect, createSignal, omit } from "solid-js";

import { MarqueeRow, type MarqueeProps } from "./marquee/row.tsx";

export type MeasuredMarqueeProps = MarqueeProps & {
  /** Pixels per second, whatever the items add up to. */
  speed?: number;
};

/**
 * Takes the props of Marquee, and repeats the children until they cover the
 * row, so a short list leaves no gap on a wide screen.
 */
export function MeasuredMarquee(props: MeasuredMarqueeProps): JSX.Element {
  const [root, setRoot] = createSignal<HTMLDivElement>();
  const [copies, setCopies] = createSignal(2);
  createEffect(
    () => ({ el: root(), speed: props.speed }),
    ({ el, speed }) =>
      el && marquee(el, { speed, onCopies: (n) => setCopies(n) }),
  );
  return (
    <MarqueeRow {...omit(props, "speed")} copies={copies()} setRow={setRoot} />
  );
}
