// Values on a scale, on @ui-sdk: a slider the user drags, a progress bar for a
// task and a meter for a reading, each with its label and formatted value.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/progress.css";
import "@risinghq/ui/theme/slider.css";
import {
  Meter as BaseMeter,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
  MeterValue,
} from "@ui-sdk/solid/meter";
import {
  Progress as BaseProgress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from "@ui-sdk/solid/progress";
import {
  Slider as BaseSlider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  SliderValue,
  type NumberFormat,
} from "@ui-sdk/solid/slider";
import { Show } from "solid-js";

import type { FrameProps } from "./field.tsx";
import { SdkField } from "./sdk-frame.tsx";

export type SliderProps = FrameProps & {
  value?: number;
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
  /** Names the thumb when the field has no visible label. */
  "aria-label"?: string;
};

/** The label and the current value share a row above the track. */
export function Slider(props: SliderProps) {
  return (
    <SdkField {...props}>
      <BaseSlider
        value={props.value}
        defaultValue={props.defaultValue}
        onValueChange={(value) => props.onValueChange?.(value as number)}
        onValueCommit={(value) => props.onValueCommit?.(value as number)}
        min={props.min}
        max={props.max}
        step={props.step}
        format={props.format}
      >
        <SliderValue />
        <SliderControl>
          <SliderTrack>
            <SliderIndicator />
            <SliderThumb aria-label={props["aria-label"]} />
          </SliderTrack>
        </SliderControl>
      </BaseSlider>
    </SdkField>
  );
}

export type ProgressProps = {
  label: string;
  /** From 0 to 100. `null` shows work of unknown length. */
  value: number | null;
  /** Shows the bar alone, for a row that already says what it measures. The label still names it. */
  hideLabel?: boolean;
  class?: string;
};

export function Progress(props: ProgressProps) {
  return (
    <BaseProgress
      value={props.value}
      class={props.class}
      data-label={props.hideLabel ? "hidden" : undefined}
    >
      <ProgressLabel class={props.hideLabel ? "ui-visually-hidden" : undefined}>
        {props.label}
      </ProgressLabel>
      <Show when={!props.hideLabel}>
        <ProgressValue />
      </Show>
      <ProgressTrack>
        <ProgressIndicator />
      </ProgressTrack>
    </BaseProgress>
  );
}

export type MeterProps = {
  label: string;
  value: number;
  min?: number;
  max?: number;
  class?: string;
};

export function Meter(props: MeterProps) {
  return (
    <BaseMeter
      value={props.value}
      min={props.min}
      max={props.max}
      class={props.class}
    >
      <MeterLabel>{props.label}</MeterLabel>
      <MeterValue />
      <MeterTrack>
        <MeterIndicator />
      </MeterTrack>
    </BaseMeter>
  );
}
