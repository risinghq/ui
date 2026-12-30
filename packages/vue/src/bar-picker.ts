// Written by scripts/vue-from-solid.ts from packages/solid/src/bar-picker.tsx.
// Change that file and run `bun run vue`.

// Bars to pick one of. Painted by the theme's bar-picker.css and run by
// @risinghq/ui/radio-items.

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

import "@risinghq/ui/theme/bar-picker.css";

export type BarPickerBar = {
  value: string;
  /** Stands under the bar. */
  label: string;
  amount: number;
  /** Stands in the cap. Defaults to the amount. */
  text?: string;
};

export type BarPickerProps = {
  /** Names what is picked, such as "Hour". */
  label: string;
  bars: BarPickerBar[];
  /** The amount of a full bar. Defaults to the largest. */
  max?: number;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  class?: string;
  style?: CSSProperties;
};

export const BarPicker = part<BarPickerProps>(
  "BarPicker",
  {
    props: ["label", "bars", "max", "value", "defaultValue", "onValueChange"],
    booleans: [],
  },
  (props) => {
    const [root, setRoot] = createSignal<HTMLElement>();
    const [own, setOwn] = createSignal((() => props.defaultValue)());
    const value = createMemo(() => props.value ?? own());
    const max = createMemo(
      () => props.max ?? Math.max(1, ...props.bars.map(({ amount }) => amount)),
    );
    const onPick = (picked: string) => {
      setOwn(picked);
      props.onValueChange?.(picked);
    };
    createEffect(root, (el) =>
      el ? radioItems(el, () => ({ onPick })) : undefined,
    );

    return () =>
      h(
        "div",
        {
          "data-slot": "bar-picker",
          role: "radiogroup",
          "aria-label": props.label,
          class: props.class,
          style: props.style,
          ref: elementRef(setRoot),
        },
        [
          props.bars.map((bar) =>
            h(
              "button",
              {
                type: "button",
                role: "radio",
                "data-slot": "bar-picker-item",
                "data-value": bar.value,
                "aria-label": `${bar.label}, ${bar.text ?? bar.amount}`,
                "aria-checked": bar.value === value() ? "true" : "false",
                tabindex:
                  bar.value === (value() ?? props.bars[0]?.value) ? 0 : -1,
                style: { "--bar-share": bar.amount / max() },
              },
              [
                h("span", { "data-slot": "bar-picker-column" }, [
                  h("span", { "data-slot": "bar-picker-cap" }, [
                    bar.text ?? bar.amount,
                  ]),
                  h("span", { "data-slot": "bar-picker-bar" }),
                ]),
                h("span", { "data-slot": "bar-picker-label" }, [bar.label]),
              ],
            ),
          ),
        ],
      );
  },
);
