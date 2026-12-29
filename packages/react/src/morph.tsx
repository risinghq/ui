// One box that moves between its views. Painted by the theme's morph.css and
// run by @risinghq/ui/morph.

import { morph } from "@risinghq/ui/morph";

import "@risinghq/ui/theme/morph.css";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

export type MorphProps = {
  /** The name of the view to show. */
  view: string;
  /**
   * Draws each view, by name. All of them stay on the page, and the hidden
   * ones are inert. Give each at least one element: bare text does not fade.
   */
  views: Record<string, () => ReactNode>;
  className?: string;
  /** The look of the box: its radius and ground may change with the view. */
  style?: CSSProperties;
};

export function Morph({ view, views, className, style }: MorphProps) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => morph(root.current!), []);

  return (
    <div
      data-slot="morph"
      data-view={view}
      className={className}
      style={style}
      ref={root}
    >
      {Object.entries(views).map(([name, draw]) => (
        <div
          key={name}
          data-slot="morph-view"
          data-name={name}
          data-active={name === view ? "" : undefined}
          inert={name !== view}
        >
          {draw()}
        </div>
      ))}
    </div>
  );
}
