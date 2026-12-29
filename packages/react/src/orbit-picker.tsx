// Items that circle the chosen one. Painted by the theme's orbit-picker.css and
// run by @risinghq/ui/orbit-picker.

import { orbitPicker } from "@risinghq/ui/orbit-picker";

import "@risinghq/ui/theme/orbit-picker.css";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

export type OrbitPickerOption = {
  value: string;
  /** Names the item for a screen reader. */
  label: string;
  /** Draws it. An <img> fills the item. */
  content: () => ReactNode;
};

export type OrbitPickerProps = {
  /** Names what is picked, such as "Friend". */
  label: string;
  /** Best an odd number: one in the middle, and large and small in turn. */
  options: OrbitPickerOption[];
  value?: string;
  /** The choice at the start. Defaults to the first option's. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  className?: string;
  style?: CSSProperties;
};

export function OrbitPicker({
  label,
  options,
  value,
  defaultValue,
  onValueChange,
  className,
  style,
}: OrbitPickerProps) {
  const root = useRef<HTMLDivElement>(null);
  const [own, setOwn] = useState(defaultValue ?? options[0]?.value);
  const chosen = value ?? own;
  /** Where the middle was at the start. The script trades seats from there. */
  const [first] = useState(() =>
    options.findIndex((option) => option.value === chosen),
  );
  const onPick = (picked: string) => {
    setOwn(picked);
    onValueChange?.(picked);
  };
  const work = useRef({ onPick });

  useEffect(() => {
    work.current = { onPick };
  });
  useEffect(() => orbitPicker(root.current!, () => work.current), []);

  return (
    <div
      data-slot="orbit-picker"
      role="radiogroup"
      aria-label={label}
      className={className}
      style={
        { ...style, "--orbit-picker-count": options.length } as CSSProperties
      }
      ref={root}
    >
      <div data-slot="orbit-picker-ring">
        {options.map((option, index) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            data-slot="orbit-picker-item"
            data-value={option.value}
            aria-label={option.label}
            aria-checked={option.value === chosen}
            tabIndex={option.value === chosen ? 0 : -1}
            style={
              {
                "--orbit-picker-seat": index - (index > first ? 1 : 0),
              } as CSSProperties
            }
          >
            {option.content()}
          </button>
        ))}
      </div>
    </div>
  );
}
