// Written by scripts/vue-from-solid.ts from packages/solid/src/tab-bar.tsx.
// Change that file and run `bun run vue`.

// The menu at the foot of an app. Painted by the theme's tab-bar.css.

import type { CSSProperties } from "vue";

import type { Child } from "./component.ts";
import { h, part } from "./part.ts";

import "@risinghq/ui/theme/tab-bar.css";

export type TabBarItem = {
  value: string;
  label: string;
  /** Draws an <svg>. */
  icon: () => Child;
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
  style?: CSSProperties;
};

export const TabBar = part<TabBarProps>(
  "TabBar",
  { props: ["label", "items", "value", "onValueChange"], booleans: [] },
  (props) => {
    return () =>
      h(
        "nav",
        {
          "data-slot": "tab-bar",
          "aria-label": props.label,
          class: props.class,
          style: props.style,
        },
        [
          props.items.map((item) =>
            item.href
              ? h(
                  "a",
                  {
                    "data-slot": "tab-bar-item",
                    href: item.href,
                    "aria-current":
                      item.value === props.value ? "page" : undefined,
                    onClick: () => props.onValueChange?.(item.value),
                  },
                  [
                    h("span", { "data-slot": "tab-bar-icon" }, [item.icon()]),
                    h("span", { "data-slot": "tab-bar-label" }, [
                      h("span", null, [item.label]),
                    ]),
                  ],
                )
              : h(
                  "button",
                  {
                    type: "button",
                    "data-slot": "tab-bar-item",
                    "aria-current":
                      item.value === props.value ? "page" : undefined,
                    onClick: () => props.onValueChange?.(item.value),
                  },
                  [
                    h("span", { "data-slot": "tab-bar-icon" }, [item.icon()]),
                    h("span", { "data-slot": "tab-bar-label" }, [
                      h("span", null, [item.label]),
                    ]),
                  ],
                ),
          ),
        ],
      );
  },
);
