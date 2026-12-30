// A named scrolling region with a thin themed scrollbar and edge fades, on
// @ui-sdk ScrollArea. A table inside keeps its header row in view.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/scroll-area.css";
import type { JSX } from "@solidjs/web";
import {
  ScrollArea as Base,
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@ui-sdk/solid/scroll-area";

export type ScrollAreaProps = {
  /** Names the region for screen readers. */
  label: string;
  /** A CSS length, like "16rem". Without it, give the area a height. */
  height?: string;
  children: JSX.Element;
  class?: string;
};

export function ScrollArea(props: ScrollAreaProps) {
  return (
    <Base
      class={props.class}
      style={
        props.height ? { "--scroll-area-height": props.height } : undefined
      }
    >
      <ScrollAreaViewport role="region" aria-label={props.label}>
        <ScrollAreaContent>{props.children}</ScrollAreaContent>
      </ScrollAreaViewport>
      <ScrollAreaScrollbar orientation="vertical">
        <ScrollAreaThumb />
      </ScrollAreaScrollbar>
    </Base>
  );
}
