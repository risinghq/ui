// Values on a scale: a slider the user drags, on @ui-sdk, and plain elements
// for the progress of a task and for a reading, each with its label and value.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/progress.css";
import "@risinghq/ui/theme/slider.css";
import {
  Slider as BaseSlider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  SliderValue,
} from "@ui-sdk/vue/slider";
import { h, mergeProps, useId } from "vue";

import { component, stateful, type PropsOf } from "./component.ts";
import { splitFrame, type FrameProps } from "./field.ts";
import { sdkFrame } from "./sdk-frame.ts";

export type SliderProps = FrameProps &
  Omit<PropsOf<typeof BaseSlider>, "name" | "disabled" | "class"> & {
    /** Names the thumb when the field has no visible label. */
    "aria-label"?: string;
  };

/** The label and the current value share a row above the track. */
export const Slider = component<SliderProps>(
  (props) => {
    const { frame, control } = splitFrame(props);
    const { "aria-label": ariaLabel, ...slider } = control;
    return sdkFrame(
      frame,
      h(
        BaseSlider,
        { ...slider, name: frame.name, disabled: frame.disabled },
        () => [
          h(SliderValue),
          h(SliderControl, () => [
            h(SliderTrack, () => [
              h(SliderIndicator),
              h(SliderThumb, { "aria-label": ariaLabel }),
            ]),
          ]),
        ],
      ),
    );
  },
  ["disabled"],
);

type Bar = {
  slot: "progress" | "meter";
  id: string;
  label: string;
  /** The share that is filled, from 0 to 100, or null when it is unknown. */
  share: number | null;
  hideLabel?: boolean;
  /** What the root holds beside what every bar has. */
  root: object;
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

function bar({ slot, id, label, share, hideLabel, root }: Bar) {
  const isUnknown = share === null;
  const text = isUnknown ? undefined : `${Math.round(share)}%`;

  return h(
    "div",
    mergeProps(root as never, {
      "data-slot": slot,
      role: slot === "meter" ? "meter" : "progressbar",
      "aria-valuetext": text,
      "aria-labelledby": id,
    }),
    [
      h(
        "span",
        {
          class: hideLabel ? "ui-visually-hidden" : undefined,
          "data-slot": `${slot}-label`,
          id,
        },
        label,
      ),
      hideLabel
        ? null
        : h("span", { "data-slot": `${slot}-value`, "aria-hidden": "true" }, [
            text,
          ]),
      h("div", { "data-slot": `${slot}-track` }, [
        h("div", {
          "data-slot": `${slot}-indicator`,
          "data-indeterminate": isUnknown ? "" : undefined,
          style: isUnknown
            ? undefined
            : { insetInlineStart: 0, width: `${share}%` },
        }),
      ]),
    ],
  );
}

export type ProgressProps = {
  label: string;
  /** From 0 to 100. `null` shows work of unknown length. */
  value: number | null;
  /** Shows the bar alone, for a row that already says what it measures. The
   * label still names it. */
  hideLabel?: boolean;
  class?: unknown;
};

export const Progress = stateful<ProgressProps>(
  "Progress",
  (props) => {
    const id = useId();

    return () => {
      const { label, value, hideLabel, ...rest } = props();
      const share = value == null ? null : clamp(value, 0, 100);
      return bar({
        slot: "progress",
        id,
        label,
        share,
        hideLabel,
        root: mergeProps(rest as never, {
          "aria-valuemin": 0,
          "aria-valuemax": 100,
          "aria-valuenow": share ?? undefined,
          "data-label": hideLabel ? "hidden" : undefined,
        }),
      });
    };
  },
  ["hideLabel"],
);

export type MeterProps = {
  label: string;
  value: number;
  min?: number;
  max?: number;
  class?: unknown;
};

export const Meter = stateful<MeterProps>("Meter", (props) => {
  const id = useId();

  return () => {
    const { label, value, min = 0, max = 100, ...rest } = props();
    const now = clamp(value, min, max);
    return bar({
      slot: "meter",
      id,
      label,
      share: max > min ? ((now - min) / (max - min)) * 100 : 0,
      root: mergeProps(rest as never, {
        "aria-valuemin": min,
        "aria-valuemax": max,
        "aria-valuenow": now,
      }),
    });
  };
});
