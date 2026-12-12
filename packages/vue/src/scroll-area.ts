// A named scrolling region with a thin themed scrollbar and edge fades, on
// @ui-sdk ScrollArea. A table inside keeps its header row in view.

import "@risinghq/ui/theme/components.css";
import {
  ScrollArea as Base,
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@ui-sdk/vue/scroll-area";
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
      Base,
      {
        class: className,
        style: height ? { "--scroll-area-height": height } : undefined,
      },
      () => [
        h(ScrollAreaViewport, { role: "region", "aria-label": label }, () => [
          h(ScrollAreaContent, () => slots.default?.()),
        ]),
        h(ScrollAreaScrollbar, { orientation: "vertical" }, () => [
          h(ScrollAreaThumb),
        ]),
      ],
    ),
);
