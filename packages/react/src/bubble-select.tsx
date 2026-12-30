// A button that shows one of a few choices, and opens a bubble with all of them
// side by side. Painted by the theme's bubble-select.css and run by
// @risinghq/ui/bubble-select.

import { bubbleSelect } from "@risinghq/ui/bubble-select";

import "@risinghq/ui/theme/letters.css";
import "@risinghq/ui/theme/bubble-select.css";
import { useEffect, useRef, useState, type ReactNode } from "react";

export type BubbleOption = {
  value: string;
  label: string;
  /** Draws an <svg>. It is shown on the button and on the choice. */
  icon?: () => ReactNode;
};

export type BubbleSelectProps = {
  /** Names what is picked, such as "Who can see this". */
  label: string;
  /** Two to four, which fit side by side. */
  options: BubbleOption[];
  value?: string;
  /** The choice at the start. Defaults to the first option's. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  className?: string;
};

export function BubbleSelect({
  label,
  options,
  value,
  defaultValue,
  onValueChange,
  disabled,
  className,
}: BubbleSelectProps) {
  const root = useRef<HTMLSpanElement>(null);
  const [own, setOwn] = useState(defaultValue ?? options[0]?.value);
  const shown = value ?? own;
  const current = options.find((option) => option.value === shown)?.label ?? "";
  const onPick = (picked: string) => {
    setOwn(picked);
    onValueChange?.(picked);
  };
  const work = useRef({ onPick });

  useEffect(() => {
    work.current = { onPick };
  });
  useEffect(() => bubbleSelect(root.current!, () => work.current), []);

  return (
    <span data-slot="bubble-select" className={className} ref={root}>
      <button
        type="button"
        data-slot="bubble-select-trigger"
        aria-label={`${label}: ${current}`}
        aria-haspopup="menu"
        aria-expanded="false"
        disabled={disabled}
      >
        <span data-slot="bubble-select-icons" aria-hidden="true">
          {options.map((option) => (
            <span
              key={option.value}
              data-current={option.value === shown ? "" : undefined}
            >
              {option.icon?.()}
            </span>
          ))}
        </span>
        <span data-slot="bubble-select-word">{current}</span>
        <span data-slot="bubble-select-moving" aria-hidden="true">
          <span data-slot="letters" />
        </span>
        <svg
          data-slot="bubble-select-chevron"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m3 7.5 9 9 9-9" />
        </svg>
      </button>
      <span
        data-slot="bubble-select-bubble"
        role="menu"
        aria-label={label}
        aria-orientation="horizontal"
        inert
      >
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            role="menuitemradio"
            tabIndex={-1}
            data-slot="bubble-select-choice"
            data-value={option.value}
            aria-checked={option.value === shown}
          >
            {option.icon?.()}
            <span>{option.label}</span>
          </button>
        ))}
      </span>
    </span>
  );
}
