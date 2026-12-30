// A named scrolling region with a thin themed scrollbar and edge fades, on
// @ui-sdk ScrollArea. A table inside keeps its header row in view.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/scroll-area.css";
import {
  ScrollArea as Base,
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@ui-sdk/react/scroll-area";
import type { CSSProperties, ReactNode } from "react";

export type ScrollAreaProps = {
  /** Names the region for screen readers. */
  label: string;
  /** A CSS length, like "16rem". Without it, give the area a height. */
  height?: string;
  children: ReactNode;
  className?: string;
};

export function ScrollArea({
  label,
  height,
  children,
  className,
}: ScrollAreaProps) {
  return (
    <Base
      className={className}
      style={
        height
          ? ({ "--scroll-area-height": height } as CSSProperties)
          : undefined
      }
    >
      <ScrollAreaViewport role="region" aria-label={label}>
        <ScrollAreaContent>{children}</ScrollAreaContent>
      </ScrollAreaViewport>
      <ScrollAreaScrollbar orientation="vertical">
        <ScrollAreaThumb />
      </ScrollAreaScrollbar>
    </Base>
  );
}
