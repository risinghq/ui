// Written by scripts/vue-from-solid.ts from packages/solid/src/morph.tsx.
// Change that file and run `bun run vue`.

// One box that moves between its views. Painted by the theme's morph.css and
// run by @risinghq/ui/morph.

import { morph } from "@risinghq/ui/morph";
import { type CSSProperties } from "vue";

import { type Child } from "./component.ts";
import { createEffect, createSignal, elementRef, h, part } from "./part.ts";

import "@risinghq/ui/theme/morph.css";

export type MorphProps = {
  /** The name of the view to show. */
  view: string;
  /**
   * Draws each view, by name. All of them stay on the page, and the hidden
   * ones are inert. Give each at least one element: bare text does not fade.
   */
  views: Record<string, () => Child>;
  /** Both views travel along with the element they share, as in a menu. */
  carry?: boolean;
  class?: string;
  /** The look of the box: its radius and ground may change with the view. */
  style?: CSSProperties;
};

export const Morph = part<MorphProps>(
  "Morph",
  { props: ["view", "views"], booleans: ["carry"] },
  (props) => {
    const [root, setRoot] = createSignal<HTMLElement>();
    createEffect(root, (el) => (el ? morph(el) : undefined));

    return () =>
      h(
        "div",
        {
          "data-slot": "morph",
          "data-view": props.view,
          "data-carry": props.carry ? "" : undefined,
          class: props.class,
          style: props.style,
          ref: elementRef(setRoot),
        },
        [
          Object.keys(props.views).map((name) =>
            h(
              "div",
              {
                "data-slot": "morph-view",
                "data-name": name,
                "data-active": name === props.view ? "" : undefined,
                inert: name !== props.view,
              },
              [props.views[name]!()],
            ),
          ),
        ],
      );
  },
);
