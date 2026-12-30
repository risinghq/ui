// Written by scripts/vue-from-solid.ts from packages/solid/src/pill-slider.tsx.
// Change that file and run `bun run vue`.

// A slider whose filled part is a pill that holds the value in words. Painted
// by the theme's pill-slider.css and run by @risinghq/ui/pill-slider.

import {
  pillSlider,
  type PillSlider as Handle,
} from "@risinghq/ui/pill-slider";
import { nearestStep, placeOf } from "@risinghq/ui/range";

import { createEffect, createSignal, elementRef, h, part } from "./part.ts";

import "@risinghq/ui/theme/letters.css";
import "@risinghq/ui/theme/pill-slider.css";

export type PillSliderProps = {
  /** Names the slider, such as "Trial length". */
  label: string;
  min?: number;
  max?: number;
  step?: number;
  value?: number;
  /** The value at the start. Defaults to `min`. */
  defaultValue?: number;
  /** Writes a value as text. Defaults to the number. */
  format?: (value: number) => string;
  /** Runs at each new value, also while the pill is dragged. */
  onValueChange?: (value: number) => void;
  /** Runs once the pointer lets go, or a key has moved it. */
  onValueCommit?: (value: number) => void;
  name?: string;
  disabled?: boolean;
  class?: string;
};

export const PillSlider = part<PillSliderProps>(
  "PillSlider",
  {
    props: [
      "label",
      "min",
      "max",
      "step",
      "value",
      "defaultValue",
      "format",
      "onValueChange",
      "onValueCommit",
      "name",
    ],
    booleans: ["disabled"],
  },
  (props) => {
    const [root, setRoot] = createSignal<HTMLElement>();
    let handle: Handle | undefined;
    const min = () => props.min ?? 0;
    const max = () => props.max ?? 100;
    const step = () => props.step ?? 1;
    const format = (value: number) => props.format?.(value) ?? String(value);
    const first = (() =>
      nearestStep(props.value ?? props.defaultValue ?? min(), {
        min: min(),
        max: max(),
        step: step(),
      }))();

    createEffect(root, (el) => {
      if (!el) return;
      handle = pillSlider(el, () => ({
        step: step(),
        format,
        onValueChange: (value) => props.onValueChange?.(value),
        onValueCommit: (value) => props.onValueCommit?.(value),
      }));
      return () => handle?.stop();
    });
    createEffect(
      () => props.value,
      (value) => {
        if (value !== undefined) handle?.set(value);
      },
    );

    return () =>
      h(
        "span",
        {
          "data-slot": "pill-slider",
          class: props.class,
          ref: elementRef(setRoot),
          style: { "--at": (() => placeOf(first, min(), max()))() },
        },
        [
          h("span", { "data-slot": "pill-slider-end", "aria-hidden": "true" }, [
            format(max()),
          ]),
          h(
            "span",
            { "data-slot": "pill-slider-fill", "aria-hidden": "true" },
            [
              h("span", { "data-slot": "pill-slider-pill" }, [
                h("span", { "data-slot": "letters", dir: "auto" }, [
                  (() => format(first))(),
                ]),
              ]),
            ],
          ),
          h("span", { "data-slot": "pill-slider-grip" }),
          h(
            "span",
            { "data-slot": "pill-slider-size", "aria-hidden": "true" },
            [
              h("span", null, [format(min())]),
              h("span", null, [format(max())]),
            ],
          ),
          h("input", {
            type: "range",
            "aria-label": props.label,
            "aria-valuetext": (() => format(first))(),
            min: min(),
            max: max(),
            step: step(),
            value: first,
            name: props.name,
            disabled: props.disabled,
          }),
        ],
      );
  },
);
