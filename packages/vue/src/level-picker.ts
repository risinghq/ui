// Written by scripts/vue-from-solid.ts from packages/solid/src/level-picker.tsx.
// Change that file and run `bun run vue`.

// Numbered levels, ticked up to the one that was reached. Painted by the theme's
// level-picker.css and run by @risinghq/ui/radio-items.

import { radioItems } from "@risinghq/ui/radio-items";
import { type CSSProperties } from "vue";

import {
  createEffect,
  createMemo,
  createSignal,
  elementRef,
  h,
  part,
} from "./part.ts";

import "@risinghq/ui/theme/level-picker.css";

export type LevelPickerProps = {
  /** Names what is measured, such as "Serve". */
  label: string;
  /** How many levels there are, from 1. */
  levels: number;
  value?: number;
  /** The level at the start. Defaults to 0, none reached. */
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** Writes a level. Defaults to the number. */
  format?: (level: number) => string;
  class?: string;
  style?: CSSProperties;
};

export const LevelPicker = part<LevelPickerProps>(
  "LevelPicker",
  {
    props: [
      "label",
      "levels",
      "value",
      "defaultValue",
      "onValueChange",
      "format",
    ],
    booleans: [],
  },
  (props) => {
    const [root, setRoot] = createSignal<HTMLElement>();
    const [own, setOwn] = createSignal((() => props.defaultValue ?? 0)());
    const value = createMemo(() => props.value ?? own());
    const levels = createMemo(() =>
      Array.from({ length: props.levels }, (_, index) => index + 1),
    );
    const onPick = (picked: string) => {
      setOwn(Number(picked));
      props.onValueChange?.(Number(picked));
    };
    createEffect(root, (el) =>
      el ? radioItems(el, () => ({ onPick })) : undefined,
    );

    return () =>
      h(
        "div",
        {
          "data-slot": "level-picker",
          role: "radiogroup",
          "aria-label": props.label,
          class: props.class,
          style: props.style,
          ref: elementRef(setRoot),
        },
        [
          levels().map((level) =>
            h(
              "button",
              {
                type: "button",
                role: "radio",
                "data-slot": "level-picker-item",
                "data-value": level,
                "data-reached": level <= value() ? "" : undefined,
                "aria-checked": level === value() ? "true" : "false",
                tabindex: level === (value() || 1) ? 0 : -1,
              },
              [
                h("span", null, [props.format?.(level) ?? level]),
                h(
                  "svg",
                  {
                    viewBox: "0 0 16 16",
                    fill: "none",
                    stroke: "currentColor",
                    "stroke-width": "2",
                    "aria-hidden": "true",
                  },
                  [h("path", { d: "M3 8.5 6.5 12 13 4.5", pathLength: "1" })],
                ),
              ],
            ),
          ),
        ],
      );
  },
);
