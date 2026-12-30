// A named scrolling region with a thin themed scrollbar and edge fades, both
// drawn by the browser. A table inside keeps its header row in view.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/scroll-area.css";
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
  const style = height
    ? ({ "--scroll-area-height": height } as CSSProperties)
    : undefined;
  return (
    <div data-slot="scroll-area" className={className} style={style}>
      {/* The tab stop lets the arrow keys scroll it. */}
      <div
        data-slot="scroll-area-viewport"
        role="region"
        aria-label={label}
        tabIndex={0}
      >
        <div data-slot="scroll-area-content">{children}</div>
      </div>
    </div>
  );
}
