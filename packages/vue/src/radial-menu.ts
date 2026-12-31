// Written by scripts/vue-from-solid.ts from packages/solid/src/radial-menu.tsx.
// Change that file and run `bun run vue`.

// A round button that opens a ring of actions around itself. Painted by the
// theme's radial-menu.css and run by @risinghq/ui/radial-menu.

import { radialMenu } from "@risinghq/ui/radial-menu";

import type { Child } from "./component.ts";
import {
  createEffect,
  createMemo,
  createSignal,
  elementRef,
  given,
  h,
  part,
} from "./part.ts";

import "@risinghq/ui/theme/radial-menu.css";

export type RadialMenuItem = {
  value: string;
  /** Names the action to a screen reader. */
  label: string;
  /** An <svg>. */
  icon: Child;
  /** Any CSS colour, behind the icon. */
  color?: string;
};

export type RadialMenuProps = {
  /** Names the button, such as "Create". */
  label: string;
  /** Clockwise, from the top. */
  items: RadialMenuItem[];
  onSelect: (value: string) => void;
  /** What the button shows. Defaults to a plus, which turns into a cross. */
  icon?: Child;
  disabled?: boolean;
  class?: string;
};

export const RadialMenu = part<RadialMenuProps>(
  "RadialMenu",
  { props: ["label", "items", "onSelect", "icon"], booleans: ["disabled"] },
  (props) => {
    const [root, setRoot] = createSignal<HTMLElement>();
    const items = () => props.items;
    const work = createMemo(() => ({ onSelect: props.onSelect }));
    createEffect(root, (el) => (el ? radialMenu(el, work) : undefined));

    return () =>
      h(
        "span",
        {
          "data-slot": "radial-menu",
          class: props.class,
          ref: elementRef(setRoot),
          style: { "--count": items().length },
        },
        [
          h(
            "span",
            {
              "data-slot": "radial-menu-ring",
              role: "menu",
              "aria-label": props.label,
              inert: true,
            },
            [
              items().map((item, index) =>
                h(
                  "button",
                  {
                    type: "button",
                    role: "menuitem",
                    tabindex: -1,
                    "data-slot": "radial-menu-item",
                    "data-value": item.value,
                    "aria-label": item.label,
                    style: { "--index": index, "--color": item.color },
                  },
                  [item.icon],
                ),
              ),
            ],
          ),
          h(
            "button",
            {
              type: "button",
              "data-slot": "radial-menu-trigger",
              "aria-label": props.label,
              "aria-haspopup": "menu",
              "aria-expanded": "false",
              disabled: props.disabled,
            },
            [
              given(
                props.icon,
                (icon) => icon,
                () => h(Plus),
              ),
            ],
          ),
        ],
      );
  },
);

const Plus = () =>
  h(
    "svg",
    {
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "5",
      "stroke-linecap": "round",
      "aria-hidden": "true",
    },
    [h("path", { d: "M12 3v18M3 12h18" })],
  );
