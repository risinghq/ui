// Written by scripts/vue-from-solid.ts from packages/solid/src/marquee/row.tsx.
// Change that file and run `bun run vue`.

// The marquee's markup, shared by Marquee and MeasuredMarquee.

import type { CSSProperties } from "vue";

import { component, type Child } from "../component.ts";
import { elementRef, h } from "../part.ts";

export type MarqueeProps = {
  children: Child;
  /** Names the row for assistive tech. */
  label?: string;
  /** Slides the row the other way. */
  reverse?: boolean;
  /** Holds the row under the pointer. Defaults to true. Focus always holds it. */
  pauseOnHover?: boolean;
  class?: string;
  style?: CSSProperties;
};

export const MarqueeRow = component<
  MarqueeProps & {
    /** How many times the children render. Without it, twice. */
    copies?: number;
    setRow?: (el: HTMLDivElement) => void;
  }
>(
  (props, { slots }) => {
    return h(
      "div",
      {
        "data-slot": "marquee",
        role: props.label ? "group" : undefined,
        "aria-label": props.label,
        "data-direction": props.reverse ? "reverse" : undefined,
        "data-hover": (props.pauseOnHover ?? true) ? undefined : "run",
        class: props.class,
        style: props.style,
        ref: elementRef(props.setRow),
      },
      [
        h(
          "div",
          {
            "data-slot": "marquee-track",
            style:
              props.copies === undefined
                ? undefined
                : { "--marquee-copies": props.copies },
          },
          [
            h("div", { "data-slot": "marquee-group" }, [slots.default?.()]),
            Array.from({ length: (props.copies ?? 2) - 1 }, () =>
              h(
                "div",
                {
                  "data-slot": "marquee-group",
                  "aria-hidden": "true",
                  inert: true,
                },
                [slots.default?.()],
              ),
            ),
          ],
        ),
      ],
    );
  },
  ["reverse", "pauseOnHover"],
);
