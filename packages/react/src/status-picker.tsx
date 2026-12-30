// A status shown as a dot on a person's picture, which opens into a row of
// choices. Painted by the theme's status-picker.css and run by
// @risinghq/ui/status-picker.

import { statusPicker } from "@risinghq/ui/status-picker";

import "@risinghq/ui/theme/letters.css";
import "@risinghq/ui/theme/status-picker.css";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

export type StatusOption = {
  value: string;
  /** Names the status, over the choice and to a screen reader. */
  label: string;
  /** An <svg>, shown on the open choice. */
  icon?: ReactNode;
  /** Any CSS colour: the dot's, and the choice's behind its icon. */
  color?: string;
};

export type StatusPickerProps = {
  /** Names what is picked, such as "Your status". */
  label: string;
  options: StatusOption[];
  value?: string;
  /** The status at the start. Defaults to the first option's. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  /** The person's picture: an `Avatar`, or any one element. */
  children: ReactNode;
  className?: string;
};

export function StatusPicker({
  label,
  options,
  value,
  defaultValue,
  onValueChange,
  disabled,
  children,
  className,
}: StatusPickerProps) {
  const root = useRef<HTMLSpanElement>(null);
  const [own, setOwn] = useState(defaultValue ?? options[0]?.value);
  const shown = value ?? own;
  const current = options.find((option) => option.value === shown);
  const onPick = (picked: string) => {
    setOwn(picked);
    onValueChange?.(picked);
  };
  const work = useRef({ onPick });

  useEffect(() => {
    work.current = { onPick };
  });
  useEffect(() => statusPicker(root.current!, () => work.current), []);

  return (
    <span
      data-slot="status-picker"
      className={className}
      ref={root}
      style={{ "--count": options.length } as CSSProperties}
    >
      <span data-slot="status-picker-picture">{children}</span>
      <button
        type="button"
        data-slot="status-picker-dot"
        aria-label={`${label}: ${current?.label ?? ""}`}
        aria-haspopup="menu"
        aria-expanded="false"
        disabled={disabled}
      />
      <span
        data-slot="status-picker-row"
        role="menu"
        aria-label={label}
        aria-orientation="horizontal"
        inert
      >
        {options.map((option, index) => (
          <button
            key={option.value}
            type="button"
            role="menuitemradio"
            tabIndex={-1}
            data-slot="status-picker-choice"
            data-value={option.value}
            aria-label={option.label}
            aria-checked={option.value === shown}
            style={
              { "--index": index, "--color": option.color } as CSSProperties
            }
          >
            {option.icon}
          </button>
        ))}
      </span>
      <span data-slot="status-picker-tip" aria-hidden="true">
        <span data-slot="letters" />
      </span>
    </span>
  );
}
