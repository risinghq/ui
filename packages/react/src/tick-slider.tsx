// A slider whose ruler slides under a fixed needle, and coasts when thrown.
// Painted by the theme's tick-slider.css and run by @risinghq/ui/tick-slider.

import { nearestStep } from "@risinghq/ui/pill-slider";
import {
  tickSlider,
  type TickSlider as Handle,
} from "@risinghq/ui/tick-slider";

import "@risinghq/ui/theme/letters.css";
import "@risinghq/ui/theme/tick-slider.css";
import { useEffect, useRef, useState } from "react";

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
  className?: string;
};

export function TickSlider({
  label,
  min = 0,
  max = 100,
  step = 1,
  value,
  defaultValue = min,
  format = String,
  onValueChange,
  onValueCommit,
  name,
  disabled,
  className,
}: TickSliderProps) {
  const root = useRef<HTMLSpanElement>(null);
  const handle = useRef<Handle>(undefined);
  const options = useRef({ format, onValueChange, onValueCommit });
  const [first] = useState(() =>
    nearestStep(value ?? defaultValue, { min, max, step }),
  );
  const [text] = useState(() => format(first));

  useEffect(() => {
    options.current = { format, onValueChange, onValueCommit };
  });
  useEffect(() => {
    handle.current = tickSlider(root.current!, () => options.current);
    return () => handle.current?.stop();
  }, []);
  useEffect(() => {
    if (value !== undefined) handle.current?.set(value);
  }, [value]);

  return (
    <span data-slot="tick-slider" className={className} ref={root}>
      <span data-slot="tick-slider-scale" aria-hidden="true">
        <svg data-slot="tick-slider-ruler" viewBox="0 0 1 1">
          <path data-slot="tick-slider-ticks" />
        </svg>
      </span>
      <span data-slot="tick-slider-needle" aria-hidden="true">
        <span data-slot="tick-slider-flag">
          <span data-slot="letters" dir="auto">
            {text}
          </span>
        </span>
      </span>
      <input
        type="range"
        aria-label={label}
        aria-valuetext={text}
        min={min}
        max={max}
        step={step}
        defaultValue={first}
        name={name}
        disabled={disabled}
      />
    </span>
  );
}
