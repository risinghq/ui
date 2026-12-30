// Numbered levels, ticked up to the one that was reached. Painted by the theme's
// level-picker.css and run by @risinghq/ui/radio-items.

import { radioItems } from "@risinghq/ui/radio-items";

import "@risinghq/ui/theme/level-picker.css";
import { useEffect, useRef, useState, type CSSProperties } from "react";

export type LevelPickerProps = {
  /** Names what is measured, such as "Serve". */
  label: string;
  /** How many levels there are, from 1. */
  levels: number;
  value?: number;
  /** The level at the start. Defaults to 0, none reached. */
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** Writes a level. Defaults to the number. */
  format?: (level: number) => string;
  className?: string;
  style?: CSSProperties;
};

export function LevelPicker({
  label,
  levels,
  value,
  defaultValue = 0,
  onValueChange,
  format,
  className,
  style,
}: LevelPickerProps) {
  const root = useRef<HTMLDivElement>(null);
  const [own, setOwn] = useState(defaultValue);
  const reached = value ?? own;
  const onPick = (picked: string) => {
    setOwn(Number(picked));
    onValueChange?.(Number(picked));
  };
  const work = useRef({ onPick });

  useEffect(() => {
    work.current = { onPick };
  });
  useEffect(() => radioItems(root.current!, () => work.current), []);

  return (
    <div
      data-slot="level-picker"
      role="radiogroup"
      aria-label={label}
      className={className}
      style={style}
      ref={root}
    >
      {Array.from({ length: levels }, (_, index) => index + 1).map((level) => (
        <button
          key={level}
          type="button"
          role="radio"
          data-slot="level-picker-item"
          data-value={level}
          data-reached={level <= reached ? "" : undefined}
          aria-checked={level === reached}
          tabIndex={level === (reached || 1) ? 0 : -1}
        >
          <span>{format?.(level) ?? level}</span>
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="M3 8.5 6.5 12 13 4.5" pathLength="1" />
          </svg>
        </button>
      ))}
    </div>
  );
}
