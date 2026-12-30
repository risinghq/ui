// The screens of an app, one shown at a time. Painted by the theme's screens.css
// and run by @risinghq/ui/screens.

import { screens as watchScreens } from "@risinghq/ui/screens";

import "@risinghq/ui/theme/screens.css";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

export type ScreensItem = { value: string; content: () => ReactNode };

export type ScreensProps = {
  /** The one that is shown. */
  value: string;
  /** In the order of the menu that leads to them: a later one comes from the
   * right. */
  screens: ScreensItem[];
  className?: string;
  style?: CSSProperties;
};

export function Screens({ value, screens, className, style }: ScreensProps) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => watchScreens(root.current!), []);

  return (
    <div data-slot="screens" className={className} style={style} ref={root}>
      {screens.map((screen) => (
        <div
          key={screen.value}
          data-slot="screen"
          data-active={screen.value === value ? "" : undefined}
        >
          {screen.content()}
        </div>
      ))}
    </div>
  );
}
