// A named scrolling region with a thin themed scrollbar and edge fades, both
// drawn by the theme's sheets. A table inside keeps its header row in
// view.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/scroll-area.css";
import { h } from "vue";

import { component } from "./component.ts";

export type ScrollAreaProps = {
  /** Names the region for screen readers. */
  label: string;
  /** A CSS length, like "16rem". Without it, give the area a height. */
  height?: string;
  class?: unknown;
};

export const ScrollArea = component<ScrollAreaProps>(
  ({ label, height, class: className }, { slots }) =>
    h(
      "div",
      {
        class: className,
        "data-slot": "scroll-area",
        style: height ? { "--scroll-area-height": height } : undefined,
      },
      [
        h(
          "div",
          {
            "data-slot": "scroll-area-viewport",
            "data-native": "",
            role: "region",
            "aria-label": label,
            // Lets the arrow keys scroll it.
            tabindex: 0,
          },
          [h("div", { "data-slot": "scroll-area-content" }, slots.default?.())],
        ),
      ],
    ),
);
