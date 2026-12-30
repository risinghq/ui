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
} from "@ui-sdk/react/meter";
import {
  Progress as BaseProgress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from "@ui-sdk/react/progress";
import {
  Slider as BaseSlider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  SliderValue,
} from "@ui-sdk/react/slider";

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
  /** Names the thumb when the field has no visible label. */
  "aria-label"?: string;
};

/** The label and the current value share a row above the track. */
export function Slider({
  value,
  defaultValue,
  onValueChange,
  onValueCommit,
  min,
  max,
  step,
  "aria-label": ariaLabel,
  ...frame
}: SliderProps) {
  return (
    <SdkField {...frame}>
      <BaseSlider<number>
        value={value}
        defaultValue={defaultValue}
        onValueChange={(next) => onValueChange?.(next)}
        onValueCommit={(next) => onValueCommit?.(next)}
        min={min}
        max={max}
        step={step}
      >
        <SliderValue />
        <SliderControl>
          <SliderTrack>
            <SliderIndicator />
            <SliderThumb aria-label={ariaLabel} />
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
  className?: string;
};

export function Progress({
  label,
  value,
  hideLabel,
  className,
}: ProgressProps) {
  return (
    <BaseProgress
      value={value}
      className={className}
      data-label={hideLabel ? "hidden" : undefined}
    >
      <ProgressLabel className={hideLabel ? "ui-visually-hidden" : undefined}>
        {label}
      </ProgressLabel>
      {hideLabel ? null : <ProgressValue />}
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
  className?: string;
};

export function Meter({ label, value, min, max, className }: MeterProps) {
  return (
    <BaseMeter value={value} min={min} max={max} className={className}>
      <MeterLabel>{label}</MeterLabel>
      <MeterValue />
      <MeterTrack>
        <MeterIndicator />
      </MeterTrack>
    </BaseMeter>
  );
}
