// Written by scripts/vue-from-solid.ts from packages/solid/src/bubble-select.tsx.
// Change that file and run `bun run vue`.

// A button that shows one of a few choices, and opens a bubble with all of them
// side by side. Painted by the theme's bubble-select.css and run by
// @risinghq/ui/bubble-select.

import { bubbleSelect } from "@risinghq/ui/bubble-select";

import type { Child } from "./component.ts";
import {
  createEffect,
  createMemo,
  createSignal,
  elementRef,
  h,
  part,
} from "./part.ts";

import "@risinghq/ui/theme/letters.css";
import "@risinghq/ui/theme/bubble-select.css";

export type BubbleOption = {
  value: string;
  label: string;
  /** Draws an <svg>. It is shown on the button and on the choice. */
  icon?: () => Child;
};

export type BubbleSelectProps = {
  /** Names what is picked, such as "Who can see this". */
  label: string;
  /** Two to four, which fit side by side. */
  options: BubbleOption[];
  value?: string;
  /** The choice at the start. Defaults to the first option's. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  class?: string;
};

export const BubbleSelect = part<BubbleSelectProps>(
  "BubbleSelect",
  {
    props: ["label", "options", "value", "defaultValue", "onValueChange"],
    booleans: ["disabled"],
  },
  (props) => {
    const [root, setRoot] = createSignal<HTMLElement>();
    const [own, setOwn] = createSignal(
      (() => props.defaultValue ?? props.options[0]?.value)(),
    );
    const value = createMemo(() => props.value ?? own());
    const current = createMemo(
      () =>
        props.options.find((option) => option.value === value())?.label ?? "",
    );
    const onPick = (picked: string) => {
      setOwn(picked);
      props.onValueChange?.(picked);
    };
    createEffect(root, (el) =>
      el ? bubbleSelect(el, () => ({ onPick })) : undefined,
    );

    return () =>
      h(
        "span",
        {
          "data-slot": "bubble-select",
          class: props.class,
          ref: elementRef(setRoot),
        },
        [
          h(
            "button",
            {
              type: "button",
              "data-slot": "bubble-select-trigger",
              "aria-label": `${props.label}: ${current()}`,
              "aria-haspopup": "menu",
              "aria-expanded": "false",
              disabled: props.disabled,
            },
            [
              h(
                "span",
                { "data-slot": "bubble-select-icons", "aria-hidden": "true" },
                [
                  props.options.map((option) =>
                    h(
                      "span",
                      {
                        "data-current":
                          option.value === value() ? "" : undefined,
                      },
                      [option.icon?.()],
                    ),
                  ),
                ],
              ),
              h("span", { "data-slot": "bubble-select-word" }, [current()]),
              h(
                "span",
                { "data-slot": "bubble-select-moving", "aria-hidden": "true" },
                [h("span", { "data-slot": "letters" })],
              ),
              h(
                "svg",
                {
                  "data-slot": "bubble-select-chevron",
                  viewBox: "0 0 24 24",
                  fill: "none",
                  stroke: "currentColor",
                  "stroke-width": "4",
                  "stroke-linecap": "round",
                  "stroke-linejoin": "round",
                  "aria-hidden": "true",
                },
                [h("path", { d: "m3 7.5 9 9 9-9" })],
              ),
            ],
          ),
          h(
            "span",
            {
              "data-slot": "bubble-select-bubble",
              role: "menu",
              "aria-label": props.label,
              "aria-orientation": "horizontal",
              inert: true,
            },
            [
              props.options.map((option) =>
                h(
                  "button",
                  {
                    type: "button",
                    role: "menuitemradio",
                    tabindex: -1,
                    "data-slot": "bubble-select-choice",
                    "data-value": option.value,
                    "aria-checked": option.value === value() ? "true" : "false",
                  },
                  [option.icon?.(), h("span", null, [option.label])],
                ),
              ),
            ],
          ),
        ],
      );
  },
);
