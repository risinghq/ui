// Written by scripts/vue-from-solid.ts from packages/solid/src/tick-slider.tsx.
// Change that file and run `bun run vue`.

// A slider whose ruler slides under a fixed needle, and coasts when thrown.
// Painted by the theme's tick-slider.css and run by @risinghq/ui/tick-slider.

import { nearestStep } from "@risinghq/ui/pill-slider";
import {
  tickSlider,
  type TickSlider as Handle,
} from "@risinghq/ui/tick-slider";

import { createEffect, createSignal, elementRef, h, part } from "./part.ts";

import "@risinghq/ui/theme/letters.css";
import "@risinghq/ui/theme/tick-slider.css";

export type TickSliderProps = {
  /** Names the slider, such as "Servings". */
  label: string;
  min?: number;
  max?: number;
  /** The space between two ticks. */
  step?: number;
  value?: number;
  /** The value at the start. Defaults to `min`. */
  defaultValue?: number;
  /** Writes a value as text. Defaults to the number. */
  format?: (value: number) => string;
  /** Runs at each new value, also while the ruler is dragged. */
  onValueChange?: (value: number) => void;
  /** Runs once the pointer lets go, or a key has moved it. */
  onValueCommit?: (value: number) => void;
  name?: string;
  disabled?: boolean;
  class?: string;
};

export const TickSlider = part<TickSliderProps>(
  "TickSlider",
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
      handle = tickSlider(el, () => ({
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
          "data-slot": "tick-slider",
          class: props.class,
          ref: elementRef(setRoot),
        },
        [
          h(
            "span",
            { "data-slot": "tick-slider-scale", "aria-hidden": "true" },
            [
              h(
                "svg",
                { "data-slot": "tick-slider-ruler", viewBox: "0 0 1 1" },
                [h("path", { "data-slot": "tick-slider-ticks" })],
              ),
            ],
          ),
          h(
            "span",
            { "data-slot": "tick-slider-needle", "aria-hidden": "true" },
            [
              h("span", { "data-slot": "tick-slider-flag" }, [
                h("span", { "data-slot": "letters", dir: "auto" }, [
                  (() => format(first))(),
                ]),
              ]),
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
