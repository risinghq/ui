// Written by scripts/vue-from-solid.ts from packages/solid/src/expand.tsx.
// Change that file and run `bun run vue`.

// A view that grows out of what opened it, over the whole window or a part of
// the page. Painted by the theme's expand.css and run by @risinghq/ui/expand.

import { expand } from "@risinghq/ui/expand";
import type { CSSProperties } from "vue";

import type { Child } from "./component.ts";
import { createEffect, createSignal, elementRef, h, part } from "./part.ts";

import "@risinghq/ui/theme/expand.css";

export type ExpandProps = {
  open: boolean;
  /** Asks to close, on Escape. A close button in the view sets `open`. */
  onOpenChange: (open: boolean) => void;
  /** Names the view for a screen reader. */
  label: string;
  /** What the view grows out of and goes back into. Without one it fades. */
  from?: () => Element | null | undefined;
  /** Covers the box around it rather than the window. The box needs a
   * position. */
  inside?: boolean;
  /** Fills the view, and starts at the size of what it grows out of. */
  picture?: () => Child;
  /** What is over the picture. `data-arrive` on an element makes it wait until
   * the view is nearly open, or for the milliseconds it names. */
  children?: Child;
  class?: string;
  style?: CSSProperties;
};

export const Expand = part<ExpandProps>(
  "Expand",
  {
    props: ["onOpenChange", "label", "from", "picture"],
    booleans: ["open", "inside"],
  },
  (props, { slots }) => {
    const [root, setRoot] = createSignal<HTMLDialogElement>();
    createEffect(root, (el) =>
      el
        ? expand(el, () => ({
            from: () => props.from?.(),
            inside: props.inside,
            onDismiss: () => props.onOpenChange(false),
          }))
        : undefined,
    );

    return () =>
      h(
        "dialog",
        {
          "data-slot": "expand",
          "data-inside": props.inside ? "" : undefined,
          "data-open": props.open ? "" : undefined,
          "aria-label": props.label,
          class: props.class,
          style: props.style,
          ref: elementRef(setRoot),
        },
        [
          props.picture
            ? h("div", { "data-slot": "expand-picture" }, [props.picture()])
            : undefined,
          h("div", { "data-slot": "expand-content" }, [slots.default?.()]),
        ],
      );
  },
);
