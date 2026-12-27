// Written by scripts/vue-from-solid.ts from packages/solid/src/measured-marquee.tsx.
// Change that file and run `bun run vue`.

// A marquee that measures its content, painted by the theme's marquee.css.
// The behaviour is @risinghq/ui/marquee.

import { marquee } from "@risinghq/ui/marquee";

import { MarqueeRow, type MarqueeProps } from "./marquee/row.ts";

import "@risinghq/ui/theme/marquee.css";

import {
  createEffect,
  createSignal,
  elementRef,
  h,
  omit,
  part,
} from "./part.ts";

export type MeasuredMarqueeProps = MarqueeProps & {
  /** Pixels per second, whatever the items add up to. */
  speed?: number;
};

/**
 * Takes the props of Marquee, and repeats the children until they cover the
 * row, so a short list leaves no gap on a wide screen.
 */
export const MeasuredMarquee = part<MeasuredMarqueeProps>(
  "MeasuredMarquee",
  { props: ["speed"], booleans: [] },
  (props, { slots }) => {
    const [root, setRoot] = createSignal<HTMLDivElement>();
    const [copies, setCopies] = createSignal(2);
    createEffect(
      () => ({ el: root(), speed: props.speed }),
      ({ el, speed }) =>
        el && marquee(el, { speed, onCopies: (n) => setCopies(n) }),
    );
    return () =>
      h(
        MarqueeRow,
        { ...omit(props, "speed"), copies: copies(), ref: elementRef(setRoot) },
        () => [slots.default?.()],
      );
  },
);
