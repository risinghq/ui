// Chips to pick one of. Painted by the theme's chip-picker.css and run by
// @risinghq/ui/radio-items.

import { radioItems } from "@risinghq/ui/radio-items";

import "@risinghq/ui/theme/chip-picker.css";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

export type ChipPickerOption = {
  value: string;
  label: string;
  /** Draws the chip in place of the label, which still names it. */
  content?: () => ReactNode;
};

export type ChipPickerProps = {
  /** Names what is picked, such as "Day". */
  label: string;
  options: ChipPickerOption[];
  /** Makes the chips one width, and as wide as the row together. */
  fill?: boolean;
  value?: string;
  /** The choice at the start. Defaults to none. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  className?: string;
  style?: CSSProperties;
};

export function ChipPicker({
  label,
  options,
  fill,
  value,
  defaultValue,
  onValueChange,
  className,
  style,
}: ChipPickerProps) {
  const root = useRef<HTMLDivElement>(null);
  const [own, setOwn] = useState(defaultValue);
  const chosen = value ?? own;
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
      data-slot="chip-picker"
      role="radiogroup"
      aria-label={label}
      data-fill={fill ? "" : undefined}
      className={className}
      style={style}
      ref={root}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          data-slot="chip-picker-item"
          data-value={option.value}
          aria-label={option.label}
          aria-checked={option.value === chosen}
          tabIndex={option.value === (chosen ?? options[0]?.value) ? 0 : -1}
        >
          {option.content?.() ?? option.label}
        </button>
      ))}
    </div>
  );
}
