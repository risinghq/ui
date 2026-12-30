// Bars to pick one of. Painted by the theme's bar-picker.css and run by
// @risinghq/ui/radio-items.

import { radioItems } from "@risinghq/ui/radio-items";

import "@risinghq/ui/theme/bar-picker.css";
import { useEffect, useRef, useState, type CSSProperties } from "react";

export type BarPickerBar = {
  value: string;
  /** Stands under the bar. */
  label: string;
  amount: number;
  /** Stands in the cap. Defaults to the amount. */
  text?: string;
};

export type BarPickerProps = {
  /** Names what is picked, such as "Hour". */
  label: string;
  bars: BarPickerBar[];
  /** The amount of a full bar. Defaults to the largest. */
  max?: number;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  className?: string;
  style?: CSSProperties;
};

export function BarPicker({
  label,
  bars,
  max,
  value,
  defaultValue,
  onValueChange,
  className,
  style,
}: BarPickerProps) {
  const root = useRef<HTMLDivElement>(null);
  const [own, setOwn] = useState(defaultValue);
  const chosen = value ?? own;
  const most = max ?? Math.max(1, ...bars.map(({ amount }) => amount));
  const onPick = (picked: string) => {
    setOwn(picked);
    onValueChange?.(picked);
  };
  const work = useRef({ onPick });

  useEffect(() => {
    work.current = { onPick };
  });
  useEffect(() => radioItems(root.current!, () => work.current), []);

  return (
    <div
      data-slot="bar-picker"
      role="radiogroup"
      aria-label={label}
      className={className}
      style={style}
      ref={root}
    >
      {bars.map((bar) => (
        <button
          key={bar.value}
          type="button"
          role="radio"
          data-slot="bar-picker-item"
          data-value={bar.value}
          aria-label={`${bar.label}, ${bar.text ?? bar.amount}`}
          aria-checked={bar.value === chosen}
          tabIndex={bar.value === (chosen ?? bars[0]?.value) ? 0 : -1}
          style={{ "--bar-share": bar.amount / most } as CSSProperties}
        >
          <span data-slot="bar-picker-column">
            <span data-slot="bar-picker-cap">{bar.text ?? bar.amount}</span>
            <span data-slot="bar-picker-bar" />
          </span>
          <span data-slot="bar-picker-label">{bar.label}</span>
        </button>
      ))}
    </div>
  );
}
