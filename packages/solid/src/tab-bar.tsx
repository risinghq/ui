// The menu at the foot of an app. Painted by the theme's tab-bar.css.

import "@risinghq/ui/theme/tab-bar.css";
import type { JSX } from "@solidjs/web";
import { For } from "solid-js";

export type TabBarItem = {
  value: string;
  label: string;
  /** Draws an <svg>. */
  icon: () => JSX.Element;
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
  class?: string;
  style?: JSX.CSSProperties;
};

export function TabBar(props: TabBarProps): JSX.Element {
  return (
    <nav
      data-slot="tab-bar"
      aria-label={props.label}
      class={props.class}
      style={props.style}
    >
      <For each={props.items}>
        {(item) =>
          item.href ? (
            <a
              data-slot="tab-bar-item"
              href={item.href}
              aria-current={item.value === props.value ? "page" : undefined}
              onClick={() => props.onValueChange?.(item.value)}
            >
              <span data-slot="tab-bar-icon">{item.icon()}</span>
              <span data-slot="tab-bar-label">
                <span>{item.label}</span>
              </span>
            </a>
          ) : (
            <button
              type="button"
              data-slot="tab-bar-item"
              aria-current={item.value === props.value ? "page" : undefined}
              onClick={() => props.onValueChange?.(item.value)}
            >
              <span data-slot="tab-bar-icon">{item.icon()}</span>
              <span data-slot="tab-bar-label">
                <span>{item.label}</span>
              </span>
            </button>
          )
        }
      </For>
    </nav>
  );
}
