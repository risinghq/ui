// A button that opens into a choice and its confirm button, then says it is
// done. Painted by the theme's confirm-button.css and run by
// @risinghq/ui/confirm-button.

import { confirmButton } from "@risinghq/ui/confirm-button";

import "@risinghq/ui/theme/confirm-button.css";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { Chevron } from "./icons.tsx";
import { useWords } from "./words.tsx";

export type ConfirmOption = {
  value: string;
  label: string;
  /** A small picture before the label, such as a card's logo. */
  icon?: ReactNode;
};

export type ConfirmButtonProps = {
  /** What the button does, such as "Buy". */
  label: string;
  /** What to choose from. A single one is shown as it is, with no list. */
  options: ConfirmOption[];
  value?: string;
  /** Chosen at first. Defaults to the first option. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Names the list for a screen reader, such as "Pay with". */
  choiceLabel: string;
  /** What confirms, such as "Pay". */
  confirmLabel: string;
  /** Read out while it works. */
  busyLabel?: string;
  /** Shown and read out at the end. */
  doneLabel?: string;
  /** Read out when the work fails. */
  failedLabel?: string;
  /** Starts the work. The button is busy until the promise settles. */
  action: (value: string) => Promise<unknown>;
  /** Runs when the action fails, after the choice is back. */
  onError?: (error: unknown) => void;
  /** The edge that stays where it is. Defaults to center. */
  align?: "start" | "center" | "end";
  disabled?: boolean;
  className?: string;
};

export function ConfirmButton(props: ConfirmButtonProps) {
  const words = useWords();
  const {
    label,
    options,
    value,
    defaultValue,
    onValueChange,
    choiceLabel,
    confirmLabel,
    busyLabel = words.working,
    doneLabel = words.done,
    failedLabel = words.failed,
    action,
    onError,
    align,
    disabled,
    className,
  } = props;
  const root = useRef<HTMLSpanElement>(null);
  const [picked, setPicked] = useState(defaultValue);
  const chosen = value ?? picked ?? options[0]?.value ?? "";
  const hasList = options.length > 1;

  const now = {
    action: () => action(chosen),
    onError,
    busyLabel,
    doneLabel,
    failedLabel,
  };
  const work = useRef(now);
  useEffect(() => {
    work.current = now;
  });
  useEffect(() => confirmButton(root.current!, () => work.current), []);

  function choose(next: string) {
    setPicked(next);
    onValueChange?.(next);
  }

  return (
    <span
      data-slot="confirm-button"
      data-align={align}
      className={className}
      ref={root}
    >
      <span data-slot="confirm-button-shape">
        <button
          type="button"
          data-slot="confirm-button-trigger"
          disabled={disabled}
        >
          {label}
        </button>
        <span
          data-slot="confirm-button-panel"
          role="group"
          aria-label={label}
          tabIndex={-1}
          inert
        >
          <span data-slot="confirm-button-choice">
            <span
              data-slot="confirm-button-options"
              aria-hidden={hasList || undefined}
            >
              {options.map((option) => (
                <span
                  key={option.value}
                  data-slot="confirm-button-option"
                  data-chosen={option.value === chosen ? "" : undefined}
                >
                  {option.icon}
                  <span>{option.label}</span>
                </span>
              ))}
            </span>
            {hasList && (
              <>
                <Chevron />
                <select
                  aria-label={choiceLabel}
                  value={chosen}
                  onChange={(event) => choose(event.currentTarget.value)}
                >
                  {options.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </>
            )}
          </span>
          <button type="button" data-slot="confirm-button-go">
            <span>{confirmLabel}</span>
            <span data-slot="confirm-button-track" />
          </button>
        </span>
        <span data-slot="confirm-button-fill" />
        <span data-slot="confirm-button-done" aria-hidden="true">
          <svg viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M10 0a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4.6 7.5-4.9 6.3a1.2 1.2 0 0 1-1.8.1l-2.6-2.7a1.2 1.2 0 0 1 1.7-1.6l1.7 1.7 4-5.2a1.2 1.2 0 0 1 1.9 1.4Z"
            />
          </svg>
          <span>{doneLabel}</span>
        </span>
      </span>
      <span
        data-slot="confirm-button-status"
        role="status"
        className="ui-visually-hidden"
      />
    </span>
  );
}
