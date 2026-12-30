// Written by scripts/vue-from-solid.ts from packages/solid/src/scroll-area.tsx.
// Change that file and run `bun run vue`.

// A named scrolling region with a thin themed scrollbar and edge fades, both
// drawn by the browser. A table inside keeps its header row in view.

import { component, type Child } from "./component.ts";
import { h } from "./part.ts";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/scroll-area.css";

export type ScrollAreaProps = {
  /** Names the region for screen readers. */
  label: string;
  /** A CSS length, like "16rem". Without it, give the area a height. */
  height?: string;
  children: Child;
  class?: string;
};

export const ScrollArea = component<ScrollAreaProps>((props, { slots }) => {
  return h(
    "div",
    {
      "data-slot": "scroll-area",
      class: props.class,
      style: props.height
        ? { "--scroll-area-height": props.height }
        : undefined,
    },
    [
      h(
        "div",
        {
          "data-slot": "scroll-area-viewport",
          role: "region",
          "aria-label": props.label,
          tabindex: 0,
        },
        [h("div", { "data-slot": "scroll-area-content" }, [slots.default?.()])],
      ),
    ],
  );
});
