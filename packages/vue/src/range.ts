// Values on a scale, on @ui-sdk: a slider the user drags, a progress bar for a
// task and a meter for a reading, each with its label and formatted value.

import "@risinghq/ui/theme/components.css";
import {
  Meter as BaseMeter,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
  MeterValue,
} from "@ui-sdk/vue/meter";
import {
  Progress as BaseProgress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from "@ui-sdk/vue/progress";
import {
  Slider as BaseSlider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  SliderValue,
} from "@ui-sdk/vue/slider";
import { h } from "vue";

import { component, type PropsOf } from "./component.ts";
import { frame, splitFrame, type FrameProps } from "./field.ts";

export type SliderProps = FrameProps &
  Omit<PropsOf<typeof BaseSlider>, "name" | "disabled" | "class"> & {
    /** Names the thumb when the field has no visible label. */
    "aria-label"?: string;
  };

/** The label and the current value share a row above the track. */
export const Slider = component<SliderProps>(
  (props) => {
    const { frame: f, control } = splitFrame(props);
    const { "aria-label": ariaLabel, ...slider } = control;
    return frame(
      f,
      h(BaseSlider, { ...slider, name: f.name, disabled: f.disabled }, () => [
        h(SliderValue),
        h(SliderControl, () => [
          h(SliderTrack, () => [
            h(SliderIndicator),
            h(SliderThumb, { "aria-label": ariaLabel }),
          ]),
        ]),
      ]),
    );
  },
  ["disabled"],
);

export type ProgressProps = {
  label: string;
  /** From 0 to 100. `null` shows work of unknown length. */
  value: number | null;
  /** Shows the bar alone, for a row that already says what it measures. The
   * label still names it. */
  hideLabel?: boolean;
  class?: unknown;
};

export const Progress = component<ProgressProps>(
  ({ label, hideLabel, ...progress }) =>
    h(
      BaseProgress,
      { ...progress, "data-label": hideLabel ? "hidden" : undefined },
      () => [
        h(
          ProgressLabel,
          { class: hideLabel ? "visually-hidden" : undefined },
          () => label,
        ),
        hideLabel ? null : h(ProgressValue),
        h(ProgressTrack, () => [h(ProgressIndicator)]),
      ],
    ),
  ["hideLabel"],
);

export type MeterProps = {
  label: string;
  value: number;
  min?: number;
  max?: number;
  class?: unknown;
};

export const Meter = component<MeterProps>(({ label, ...meter }) =>
  h(BaseMeter, meter, () => [
    h(MeterLabel, () => label),
    h(MeterValue),
    h(MeterTrack, () => [h(MeterIndicator)]),
  ]),
);
