// A named scrolling region with a thin themed scrollbar and edge fades, both
// drawn by the browser. A table inside keeps its header row in view.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/scroll-area.css";
import type { JSX } from "@solidjs/web";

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
    <div
      data-slot="scroll-area"
      class={props.class}
      style={
        props.height ? { "--scroll-area-height": props.height } : undefined
      }
    >
      {/* The tab stop lets the arrow keys scroll it. */}
      <div
        data-slot="scroll-area-viewport"
        role="region"
        aria-label={props.label}
        tabindex={0}
      >
        <div data-slot="scroll-area-content">{props.children}</div>
      </div>
    </div>
  );
}
