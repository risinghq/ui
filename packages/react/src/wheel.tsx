// Items on a wheel that turns to the chosen one. Painted by the theme's
// wheel.css and run by @risinghq/ui/wheel.

import { wheel } from "@risinghq/ui/wheel";

import "@risinghq/ui/theme/wheel.css";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

export type WheelOption = {
  value: string;
  /** Names the item for a screen reader. */
  label: string;
  /** Draws it, at the size it has in the middle. */
  content: () => ReactNode;
};

export type WheelProps = {
  /** Names what is picked, such as "Reaction". */
  label: string;
  options: WheelOption[];
  value?: string;
  /** The choice at the start. Defaults to the first option's. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** The last item is followed by the first. */
  loop?: boolean;
  className?: string;
  style?: CSSProperties;
};

export function Wheel({
  label,
  options,
  value,
  defaultValue,
  onValueChange,
  loop,
  className,
  style,
}: WheelProps) {
  const root = useRef<HTMLDivElement>(null);
  const [own, setOwn] = useState(defaultValue);
  const chosen = value ?? own;
  const place = Math.max(
    options.findIndex((option) => option.value === chosen),
    0,
  );
  const onPick = (picked: string) => {
    setOwn(picked);
    onValueChange?.(picked);
  };
  const work = useRef({ onPick });

  useEffect(() => {
    work.current = { onPick };
  });
  useEffect(() => wheel(root.current!, () => work.current), []);

  return (
    <div
      data-slot="wheel"
      role="radiogroup"
      aria-label={label}
      data-index={place}
      data-loop={loop ? "" : undefined}
      className={className}
      style={
        {
          ...style,
          "--wheel-count": options.length,
          "--wheel-start": place,
        } as CSSProperties
      }
      ref={root}
    >
      {options.map((option, index) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          data-slot="wheel-item"
          data-value={option.value}
          aria-label={option.label}
          aria-checked={index === place}
          tabIndex={index === place ? 0 : -1}
          style={{ "--wheel-index": index } as CSSProperties}
        >
          {option.content()}
        </button>
      ))}
    </div>
  );
}
