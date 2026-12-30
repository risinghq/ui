// The menu at the foot of an app. Painted by the theme's tab-bar.css.

import "@risinghq/ui/theme/tab-bar.css";
import type { CSSProperties, ReactNode } from "react";

export type TabBarItem = {
  value: string;
  label: string;
  /** Draws an <svg>. */
  icon: () => ReactNode;
  /** Makes it a link, for an app whose places have an address. */
  href?: string;
};

export type TabBarProps = {
  /** Names the menu, such as "Main". */
  label: string;
  items: TabBarItem[];
  /** The open place. None is marked when it is not in the menu. */
  value?: string;
  onValueChange?: (value: string) => void;
  className?: string;
  style?: CSSProperties;
};

export function TabBar({
  label,
  items,
  value,
  onValueChange,
  className,
  style,
}: TabBarProps) {
  return (
    <nav
      data-slot="tab-bar"
      aria-label={label}
      className={className}
      style={style}
    >
      {items.map((item) => {
        const shared = {
          "data-slot": "tab-bar-item",
          "aria-current": item.value === value ? ("page" as const) : undefined,
          onClick: () => onValueChange?.(item.value),
        };
        const inside = (
          <>
            <span data-slot="tab-bar-icon">{item.icon()}</span>
            <span data-slot="tab-bar-label">
              <span>{item.label}</span>
            </span>
          </>
        );

        return item.href ? (
          <a key={item.value} href={item.href} {...shared}>
            {inside}
          </a>
        ) : (
          <button key={item.value} type="button" {...shared}>
            {inside}
          </button>
        );
      })}
    </nav>
  );
}
