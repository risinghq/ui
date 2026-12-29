// Written by scripts/vue-from-solid.ts from packages/solid/src/hover-preview.tsx.
// Change that file and run `bun run vue`.

// A group of buttons or links with one card that glides to the item under the
// pointer and shows its picture. Painted by the theme's hover-preview.css and
// run by @risinghq/ui/hover-preview.

import { hoverPreview } from "@risinghq/ui/hover-preview";

import { type Child } from "./component.ts";
import { createEffect, createSignal, elementRef, h, part } from "./part.ts";

import "@risinghq/ui/theme/hover-preview.css";

export type HoverPreviewItem = {
  value: string;
  label: string;
  /** Draws what the card shows: an <img>, which fills it, or anything else. */
  preview: () => Child;
  /** Makes the item a link. */
  href?: string;
};

export type HoverPreviewProps = {
  /** Names the group, such as "Styles". */
  label: string;
  items: HoverPreviewItem[];
  /** Runs with the value of the item that was pressed. */
  onSelect?: (value: string) => void;
  class?: string;
};

export const HoverPreview = part<HoverPreviewProps>(
  "HoverPreview",
  { props: ["label", "items", "onSelect"], booleans: [] },
  (props) => {
    const [root, setRoot] = createSignal<HTMLElement>();
    createEffect(root, (el) => (el ? hoverPreview(el) : undefined));

    return () =>
      h(
        "div",
        {
          "data-slot": "hover-preview",
          role: "group",
          "aria-label": props.label,
          class: props.class,
          ref: elementRef(setRoot),
        },
        [
          props.items.map((item) =>
            item.href
              ? h(
                  "a",
                  {
                    "data-slot": "hover-preview-item",
                    href: item.href,
                    onClick: () => props.onSelect?.(item.value),
                  },
                  [item.label],
                )
              : h(
                  "button",
                  {
                    type: "button",
                    "data-slot": "hover-preview-item",
                    onClick: () => props.onSelect?.(item.value),
                  },
                  [item.label],
                ),
          ),
          h(
            "span",
            { "data-slot": "hover-preview-card", "aria-hidden": "true" },
            [
              h("span", { "data-slot": "hover-preview-face" }, [
                props.items.map((item) =>
                  h("span", { "data-slot": "hover-preview-picture" }, [
                    item.preview(),
                  ]),
                ),
              ]),
            ],
          ),
        ],
      );
  },
);
