// A slider whose filled part is a pill that holds the value in words. Painted
// by the theme's pill-slider.css and run by @risinghq/ui/pill-slider.

import {
  pillSlider,
  type PillSlider as Handle,
} from "@risinghq/ui/pill-slider";
import { nearestStep, placeOf } from "@risinghq/ui/range";

import "@risinghq/ui/theme/letters.css";
import "@risinghq/ui/theme/pill-slider.css";
import type { JSX } from "@solidjs/web";
import { createEffect, createSignal, untrack } from "solid-js";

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

export function PillSlider(props: PillSliderProps): JSX.Element {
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
    handle = pillSlider(el, () => ({
      step: untrack(step),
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
    <span
      data-slot="pill-slider"
      class={props.class}
      ref={setRoot}
      style={{ "--at": untrack(() => placeOf(first, min(), max())) }}
    >
      <span data-slot="pill-slider-end" aria-hidden="true">
        {format(max())}
      </span>
      <span data-slot="pill-slider-fill" aria-hidden="true">
        <span data-slot="pill-slider-pill">
          <span data-slot="letters" dir="auto">
            {untrack(() => format(first))}
          </span>
        </span>
      </span>
      <span data-slot="pill-slider-grip" />
      <span data-slot="pill-slider-size" aria-hidden="true">
        <span>{format(min())}</span>
        <span>{format(max())}</span>
      </span>
      <input
        type="range"
        aria-label={props.label}
        aria-valuetext={untrack(() => format(first))}
        min={min()}
        max={max()}
        step={untrack(step)}
        value={first}
        name={props.name}
        disabled={props.disabled}
      />
    </span>
  );
}
