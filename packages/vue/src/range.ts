// Written by scripts/vue-from-solid.ts from packages/solid/src/range.tsx.
// Change that file and run `bun run vue`.

// Values on a scale: a slider on the browser's own range input, a progress bar
// for a task and a meter for a reading, each with its label and its value.

import {
  placeOf,
  readNumber,
  watchRange,
  type NumberFormat,
} from "@risinghq/ui/range";
import { useId } from "vue";

import { FormField, Input, type FrameProps } from "./field.ts";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/progress.css";
import "@risinghq/ui/theme/slider.css";

import {
  createEffect,
  createSignal,
  elementRef,
  h,
  omit,
  part,
} from "./part.ts";

export type { NumberFormat } from "@risinghq/ui/range";

export type SliderProps = FrameProps & {
  value?: number;
  /** The value at the start. Defaults to `min`. */
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** Runs once a drag or key press ends. */
  onValueCommit?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** How the value reads on screen and to screen readers: `Intl.NumberFormat`
   * options, or a function of the value. */
  format?: NumberFormat;
  /** Names the slider when the field has no visible label. */
  "aria-label"?: string;
};

/** The label and the current value share a row above the track. */
export const Slider = part<SliderProps>(
  "Slider",
  {
    props: [
      "value",
      "defaultValue",
      "onValueChange",
      "onValueCommit",
      "min",
      "max",
      "step",
      "format",
    ],
    booleans: [],
  },
  (props) => {
    const min = () => props.min ?? 0;
    const max = () => props.max ?? 100;
    const first = () => props.defaultValue ?? min();
    const [own, setOwn] = createSignal(first());
    const [input, setInput] = createSignal<HTMLInputElement>();
    const value = () => props.value ?? own();
    const text = () => readNumber(value(), props.format);

    function change(next: number) {
      setOwn(next);
      props.onValueChange?.(next);
    }

    createEffect(input, (el) =>
      el
        ? watchRange(el, {
            onCommit: (next) => props.onValueCommit?.(next),
            onReset: (next) => setOwn(next),
          })
        : undefined,
    );

    return () =>
      h(FormField, { ...omit(props) }, () => [
        h(
          "div",
          {
            "data-slot": "slider",
            style: { "--at": placeOf(value(), min(), max()) },
          },
          [
            h("output", { "data-slot": "slider-value", "aria-live": "off" }, [
              text(),
            ]),
            h(Input, {
              "data-slot": "slider-control",
              type: "range",
              min: min(),
              max: max(),
              step: props.step ?? 1,
              value: props.value,
              defaultValue: first(),
              onValueChange: (next) => change(Number(next)),
              "aria-label": props["aria-label"],
              "aria-valuetext": text(),
              ref: elementRef(setInput),
            }),
          ],
        ),
      ]);
  },
);

const percent = (share: number) => `${Math.round(share * 100)}%`;

export type ProgressProps = {
  label: string;
  /** From 0 to 100. `null` shows work of unknown length. */
  value: number | null;
  /** Shows the bar alone, for a row that already says what it measures. The label still names it. */
  hideLabel?: boolean;
  class?: string;
};

export const Progress = part<ProgressProps>(
  "Progress",
  { props: ["label", "value"], booleans: ["hideLabel"] },
  (props) => {
    const id = useId();
    const share = () =>
      props.value === null ? undefined : placeOf(props.value, 0, 100);
    const text = () => {
      const known = share();
      return known === undefined ? undefined : percent(known);
    };

    return () =>
      h(
        "div",
        {
          "data-slot": "progress",
          class: props.class,
          "data-label": props.hideLabel ? "hidden" : undefined,
          role: "progressbar",
          "aria-labelledby": id,
          "aria-valuemin": 0,
          "aria-valuemax": 100,
          "aria-valuenow": props.value ?? undefined,
          "aria-valuetext": text(),
        },
        [
          h(
            "span",
            {
              "data-slot": "progress-label",
              class: props.hideLabel ? "ui-visually-hidden" : undefined,
              id,
            },
            [props.label],
          ),
          !props.hideLabel
            ? h(
                "span",
                { "data-slot": "progress-value", "aria-hidden": "true" },
                [text()],
              )
            : null,
          h("div", { "data-slot": "progress-track" }, [
            h("div", {
              "data-slot": "progress-indicator",
              "data-indeterminate": props.value === null ? "" : undefined,
              style: { "--at": share() },
            }),
          ]),
        ],
      );
  },
);

export type MeterProps = {
  label: string;
  value: number;
  min?: number;
  max?: number;
  class?: string;
};

export const Meter = part<MeterProps>(
  "Meter",
  { props: ["label", "value", "min", "max"], booleans: [] },
  (props) => {
    const id = useId();
    const min = () => props.min ?? 0;
    const max = () => props.max ?? 100;
    const share = () => placeOf(props.value, min(), max());

    return () =>
      h(
        "div",
        {
          "data-slot": "meter",
          class: props.class,
          role: "meter",
          "aria-labelledby": id,
          "aria-valuemin": min(),
          "aria-valuemax": max(),
          "aria-valuenow": props.value,
          "aria-valuetext": percent(share()),
        },
        [
          h("span", { "data-slot": "meter-label", id }, [props.label]),
          h("span", { "data-slot": "meter-value", "aria-hidden": "true" }, [
            percent(share()),
          ]),
          h("div", { "data-slot": "meter-track" }, [
            h("div", {
              "data-slot": "meter-indicator",
              style: { "--at": share() },
            }),
          ]),
        ],
      );
  },
);
