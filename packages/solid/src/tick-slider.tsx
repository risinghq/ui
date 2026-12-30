// A slider whose ruler slides under a fixed needle, and coasts when thrown.
// Painted by the theme's tick-slider.css and run by @risinghq/ui/tick-slider.

import { nearestStep } from "@risinghq/ui/pill-slider";
import {
  tickSlider,
  type TickSlider as Handle,
} from "@risinghq/ui/tick-slider";

import "@risinghq/ui/theme/letters.css";
import "@risinghq/ui/theme/tick-slider.css";
import type { JSX } from "@solidjs/web";
import { createEffect, createSignal, untrack } from "solid-js";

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

export function TickSlider(props: TickSliderProps): JSX.Element {
  const [root, setRoot] = createSignal<HTMLElement>();
  let handle: Handle | undefined;
  const min = () => props.min ?? 0;
  const max = () => props.max ?? 100;
  const step = () => props.step ?? 1;
  const format = (value: number) => props.format?.(value) ?? String(value);
  const first = untrack(() =>
    nearestStep(props.value ?? props.defaultValue ?? min(), {
      min: min(),
      max: max(),
      step: step(),
    }),
  );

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

  return (
    <span data-slot="tick-slider" class={props.class} ref={setRoot}>
      <span data-slot="tick-slider-scale" aria-hidden="true">
        <svg data-slot="tick-slider-ruler" viewBox="0 0 1 1">
          <path data-slot="tick-slider-ticks" />
        </svg>
      </span>
      <span data-slot="tick-slider-needle" aria-hidden="true">
        <span data-slot="tick-slider-flag">
          <span data-slot="letters" dir="auto">
            {untrack(() => format(first))}
          </span>
        </span>
      </span>
      <input
        type="range"
        aria-label={props.label}
        aria-valuetext={untrack(() => format(first))}
        min={min()}
        max={max()}
        step={step()}
        value={first}
        name={props.name}
        disabled={props.disabled}
      />
    </span>
  );
}
