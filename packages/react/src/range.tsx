// Values on a scale: a slider on the browser's own range input, a progress bar
// for a task and a meter for a reading, each with its label and its value.

import {
  placeOf,
  readNumber,
  watchRange,
  type NumberFormat,
} from "@risinghq/ui/range";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/progress.css";
import "@risinghq/ui/theme/slider.css";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";

import { FormField, Input, type FrameProps } from "./field.tsx";

export type { NumberFormat } from "@risinghq/ui/range";

const at = (share: number | undefined) => ({ "--at": share }) as CSSProperties;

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
export function Slider({
  value,
  min = 0,
  max = 100,
  step = 1,
  defaultValue = min,
  onValueChange,
  onValueCommit,
  format,
  "aria-label": ariaLabel,
  ...frame
}: SliderProps) {
  const input = useRef<HTMLInputElement>(null);
  const commit = useRef(onValueCommit);
  const [own, setOwn] = useState(defaultValue);
  const shown = value ?? own;
  const text = readNumber(shown, format);

  useEffect(() => {
    commit.current = onValueCommit;
  });
  useEffect(
    () =>
      watchRange(input.current!, {
        onCommit: (next) => commit.current?.(next),
        onReset: setOwn,
      }),
    [],
  );

  function change(next: number) {
    setOwn(next);
    onValueChange?.(next);
  }

  return (
    <FormField {...frame}>
      <div data-slot="slider" style={at(placeOf(shown, min, max))}>
        <output data-slot="slider-value" aria-live="off">
          {text}
        </output>
        <Input
          data-slot="slider-control"
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          defaultValue={defaultValue}
          onValueChange={(next) => change(Number(next))}
          aria-label={ariaLabel}
          aria-valuetext={text}
          ref={input}
        />
      </div>
    </FormField>
  );
}

const percent = (share: number) => `${Math.round(share * 100)}%`;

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
  const id = useId();
  const share = value === null ? undefined : placeOf(value, 0, 100);
  const text = share === undefined ? undefined : percent(share);

  return (
    <div
      data-slot="progress"
      className={className}
      data-label={hideLabel ? "hidden" : undefined}
      role="progressbar"
      aria-labelledby={id}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value ?? undefined}
      aria-valuetext={text}
    >
      <span
        data-slot="progress-label"
        className={hideLabel ? "ui-visually-hidden" : undefined}
        id={id}
      >
        {label}
      </span>
      {!hideLabel && (
        <span data-slot="progress-value" aria-hidden="true">
          {text}
        </span>
      )}
      <div data-slot="progress-track">
        <div
          data-slot="progress-indicator"
          data-indeterminate={value === null ? "" : undefined}
          style={at(share)}
        />
      </div>
    </div>
  );
}

export type MeterProps = {
  label: string;
  value: number;
  min?: number;
  max?: number;
  className?: string;
};

export function Meter({
  label,
  value,
  min = 0,
  max = 100,
  className,
}: MeterProps) {
  const id = useId();
  const share = placeOf(value, min, max);

  return (
    <div
      data-slot="meter"
      className={className}
      role="meter"
      aria-labelledby={id}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={percent(share)}
    >
      <span data-slot="meter-label" id={id}>
        {label}
      </span>
      <span data-slot="meter-value" aria-hidden="true">
        {percent(share)}
      </span>
      <div data-slot="meter-track">
        <div data-slot="meter-indicator" style={at(share)} />
      </div>
    </div>
  );
}
