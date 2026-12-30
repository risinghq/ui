// A slider whose filled part is a pill that holds the value in words. Painted
// by the theme's pill-slider.css and run by @risinghq/ui/pill-slider.

import {
  pillSlider,
  type PillSlider as Handle,
} from "@risinghq/ui/pill-slider";
import { nearestStep, placeOf } from "@risinghq/ui/range";

import "@risinghq/ui/theme/letters.css";
import "@risinghq/ui/theme/pill-slider.css";
import { useEffect, useRef, useState, type CSSProperties } from "react";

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
  className?: string;
};

export function PillSlider({
  label,
  min = 0,
  max = 100,
  step = 1,
  value,
  defaultValue,
  format = String,
  onValueChange,
  onValueCommit,
  name,
  disabled,
  className,
}: PillSliderProps) {
  const root = useRef<HTMLSpanElement>(null);
  const handle = useRef<Handle>(null);
  const now = { step, format, onValueChange, onValueCommit };
  const options = useRef(now);
  // The script owns these after the first render, so they never change here.
  const [first] = useState(() => {
    const at = nearestStep(value ?? defaultValue ?? min, { min, max, step });
    const style = { "--at": placeOf(at, min, max) } as CSSProperties;
    return { value: at, step, text: format(at), style };
  });

  useEffect(() => {
    options.current = now;
  });
  useEffect(() => {
    handle.current = pillSlider(root.current!, () => options.current);
    return () => handle.current?.stop();
  }, []);
  useEffect(() => {
    if (value !== undefined) handle.current?.set(value);
  }, [value]);

  return (
    <span
      data-slot="pill-slider"
      className={className}
      ref={root}
      style={first.style}
    >
      <span data-slot="pill-slider-end" aria-hidden="true">
        {format(max)}
      </span>
      <span data-slot="pill-slider-fill" aria-hidden="true">
        <span data-slot="pill-slider-pill">
          <span data-slot="letters" dir="auto">
            {first.text}
          </span>
        </span>
      </span>
      <span data-slot="pill-slider-grip" />
      <span data-slot="pill-slider-size" aria-hidden="true">
        <span>{format(min)}</span>
        <span>{format(max)}</span>
      </span>
      <input
        type="range"
        aria-label={label}
        aria-valuetext={first.text}
        min={min}
        max={max}
        step={first.step}
        defaultValue={first.value}
        name={name}
        disabled={disabled}
      />
    </span>
  );
}
