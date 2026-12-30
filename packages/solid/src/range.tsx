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
import {
  Show,
  createEffect,
  createSignal,
  createUniqueId,
  untrack,
} from "solid-js";

import { FormField, Input, type FrameProps } from "./field.tsx";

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
export function Slider(props: SliderProps) {
  const min = () => props.min ?? 0;
  const max = () => props.max ?? 100;
  const first = () => props.defaultValue ?? min();
  const [own, setOwn] = createSignal(untrack(first));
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

  return (
    <FormField {...props}>
      <div
        data-slot="slider"
        style={{ "--at": placeOf(value(), min(), max()) }}
      >
        <output data-slot="slider-value" aria-live="off">
          {text()}
        </output>
        <Input
          data-slot="slider-control"
          type="range"
          min={min()}
          max={max()}
          step={props.step ?? 1}
          value={props.value}
          defaultValue={first()}
          onValueChange={(next) => change(Number(next))}
          aria-label={props["aria-label"]}
          aria-valuetext={text()}
          ref={setInput}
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
  class?: string;
};

export function Progress(props: ProgressProps) {
  const id = createUniqueId();
  const share = () =>
    props.value === null ? undefined : placeOf(props.value, 0, 100);
  const text = () => {
    const known = share();
    return known === undefined ? undefined : percent(known);
  };

  return (
    <div
      data-slot="progress"
      class={props.class}
      data-label={props.hideLabel ? "hidden" : undefined}
      role="progressbar"
      aria-labelledby={id}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={props.value ?? undefined}
      aria-valuetext={text()}
    >
      <span
        data-slot="progress-label"
        class={props.hideLabel ? "ui-visually-hidden" : undefined}
        id={id}
      >
        {props.label}
      </span>
      <Show when={!props.hideLabel}>
        <span data-slot="progress-value" aria-hidden="true">
          {text()}
        </span>
      </Show>
      <div data-slot="progress-track">
        <div
          data-slot="progress-indicator"
          data-indeterminate={props.value === null ? "" : undefined}
          style={{ "--at": share() }}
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
  class?: string;
};

export function Meter(props: MeterProps) {
  const id = createUniqueId();
  const min = () => props.min ?? 0;
  const max = () => props.max ?? 100;
  const share = () => placeOf(props.value, min(), max());

  return (
    <div
      data-slot="meter"
      class={props.class}
      role="meter"
      aria-labelledby={id}
      aria-valuemin={min()}
      aria-valuemax={max()}
      aria-valuenow={props.value}
      aria-valuetext={percent(share())}
    >
      <span data-slot="meter-label" id={id}>
        {props.label}
      </span>
      <span data-slot="meter-value" aria-hidden="true">
        {percent(share())}
      </span>
      <div data-slot="meter-track">
        <div data-slot="meter-indicator" style={{ "--at": share() }} />
      </div>
    </div>
  );
}
