// A round button that opens a ring of actions around itself. Painted by the
// theme's radial-menu.css and run by @risinghq/ui/radial-menu.

import { radialMenu } from "@risinghq/ui/radial-menu";

import "@risinghq/ui/theme/radial-menu.css";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

export type RadialMenuItem = {
  value: string;
  /** Names the action to a screen reader. */
  label: string;
  /** An <svg>. */
  icon: ReactNode;
  /** Any CSS colour, behind the icon. */
  color?: string;
};

export type RadialMenuProps = {
  /** Names the button, such as "Create". */
  label: string;
  /** Clockwise, from the top. */
  items: RadialMenuItem[];
  onSelect: (value: string) => void;
  /** What the button shows. Defaults to a plus, which turns into a cross. */
  icon?: ReactNode;
  disabled?: boolean;
  className?: string;
};

export function RadialMenu({
  label,
  items,
  onSelect,
  icon,
  disabled,
  className,
}: RadialMenuProps) {
  const root = useRef<HTMLSpanElement>(null);
  const work = useRef({ onSelect });

  useEffect(() => {
    work.current = { onSelect };
  });
  useEffect(() => radialMenu(root.current!, () => work.current), []);

  return (
    <span
      data-slot="radial-menu"
      className={className}
      ref={root}
      style={{ "--count": items.length } as CSSProperties}
    >
      <span data-slot="radial-menu-ring" role="menu" aria-label={label} inert>
        {items.map((item, index) => (
          <button
            key={item.value}
            type="button"
            role="menuitem"
            tabIndex={-1}
            data-slot="radial-menu-item"
            data-value={item.value}
            aria-label={item.label}
            style={{ "--index": index, "--color": item.color } as CSSProperties}
          >
            {item.icon}
          </button>
        ))}
      </span>
      <button
        type="button"
        data-slot="radial-menu-trigger"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded="false"
        disabled={disabled}
      >
        {icon ?? <Plus />}
      </button>
    </span>
  );
}

const Plus = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="5"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <path d="M12 3v18M3 12h18" />
  </svg>
);
