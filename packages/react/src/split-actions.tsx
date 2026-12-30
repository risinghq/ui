// Two buttons, each of which opens into two choices and a way back. Painted by
// the theme's split-actions.css and run by @risinghq/ui/split-actions.

import { splitActions } from "@risinghq/ui/split-actions";

import "@risinghq/ui/theme/split-actions.css";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

import { useWords } from "./words.tsx";

export type SplitActionsOption = {
  value: string;
  label: string;
  /** Draws an <svg>. */
  icon?: () => ReactNode;
};

export type SplitAction = {
  label: string;
  /** Draws an <svg>, shown on a round ground. */
  icon: () => ReactNode;
  /** The ground under the icon. Defaults to the accent. */
  color?: string;
  options: [SplitActionsOption, SplitActionsOption];
};

export type SplitActionsProps = {
  /** Names the group, such as "Move money". */
  label: string;
  actions: [SplitAction, SplitAction];
  /** Runs with the value of the choice that was pressed. */
  onSelect: (value: string) => void;
  /** Names the button that goes back. Defaults to "Back". */
  backLabel?: string;
  className?: string;
};

export function SplitActions(props: SplitActionsProps) {
  const words = useWords();
  const { label, actions, onSelect, backLabel = words.back, className } = props;
  const root = useRef<HTMLSpanElement>(null);
  const work = useRef({ onSelect });

  useEffect(() => {
    work.current = { onSelect };
  });
  useEffect(() => splitActions(root.current!, () => work.current), []);

  const back = (
    <button type="button" data-slot="split-actions-back" aria-label={backLabel}>
      <Cross />
    </button>
  );
  const optionsOf = (action: SplitAction) =>
    action.options.map((option) => (
      <button
        key={option.value}
        type="button"
        data-slot="split-actions-option"
        data-value={option.value}
      >
        {option.icon?.()}
        <span>{option.label}</span>
      </button>
    ));

  return (
    <span
      data-slot="split-actions"
      role="group"
      aria-label={label}
      className={className}
      ref={root}
    >
      <svg data-slot="split-actions-picture" aria-hidden="true">
        <path data-slot="split-actions-shell" />
      </svg>
      <span data-slot="split-actions-row" data-of="rest">
        {actions.map((action) => (
          <button
            key={action.label}
            type="button"
            data-slot="split-actions-trigger"
          >
            <span
              data-slot="split-actions-icon"
              style={{ "--split-actions-color": action.color } as CSSProperties}
            >
              {action.icon()}
            </span>
            <span>{action.label}</span>
          </button>
        ))}
      </span>
      <span
        data-slot="split-actions-row"
        data-of="first"
        role="group"
        aria-label={actions[0].label}
        inert
      >
        {optionsOf(actions[0])}
        {back}
      </span>
      <span
        data-slot="split-actions-row"
        data-of="second"
        role="group"
        aria-label={actions[1].label}
        inert
      >
        {back}
        {optionsOf(actions[1])}
      </span>
    </span>
  );
}

const Cross = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="4"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <path d="m4 4 16 16M20 4 4 20" />
  </svg>
);
