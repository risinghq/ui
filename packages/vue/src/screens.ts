// Written by scripts/vue-from-solid.ts from packages/solid/src/screens.tsx.
// Change that file and run `bun run vue`.

// The screens of an app, one shown at a time. Painted by the theme's screens.css
// and run by @risinghq/ui/screens.

import { screens } from "@risinghq/ui/screens";
import type { CSSProperties } from "vue";

import type { Child } from "./component.ts";
import { createEffect, createSignal, elementRef, h, part } from "./part.ts";

import "@risinghq/ui/theme/screens.css";

export type ScreensItem = { value: string; content: () => Child };

export type ScreensProps = {
  /** The one that is shown. */
  value: string;
  /** In the order of the menu that leads to them: a later one comes from the
   * right. */
  screens: ScreensItem[];
  class?: string;
  style?: CSSProperties;
};

export const Screens = part<ScreensProps>(
  "Screens",
  { props: ["value", "screens"], booleans: [] },
  (props) => {
    const [root, setRoot] = createSignal<HTMLElement>();
    createEffect(root, (el) => (el ? screens(el) : undefined));

    return () =>
      h(
        "div",
        {
          "data-slot": "screens",
          class: props.class,
          style: props.style,
          ref: elementRef(setRoot),
        },
        [
          props.screens.map((screen) =>
            h(
              "div",
              {
                "data-slot": "screen",
                "data-active": screen.value === props.value ? "" : undefined,
              },
              [screen.content()],
            ),
          ),
        ],
      );
  },
);
