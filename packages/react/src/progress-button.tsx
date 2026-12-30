// A button that becomes the progress bar of what it started, then a tick.
// Painted by the theme's progress-button.css and run by
// @risinghq/ui/progress-button.

import { labelParts, progressButton } from "@risinghq/ui/progress-button";

import "@risinghq/ui/theme/burst.css";
import "@risinghq/ui/theme/progress-button.css";
import { useEffect, useRef, type CSSProperties } from "react";

import { useWords } from "./words.tsx";

export type ProgressButtonProps = {
  /** What the button does, such as "Update". */
  label: string;
  /** While it works, such as "Updating". The letters both share stay put. */
  busyLabel: string;
  /** Read out when the work ends. */
  doneLabel?: string;
  /** Read out when the work fails. */
  failedLabel?: string;
  /**
   * Starts the work. Call `report` with a percentage as it advances. The
   * button is busy until the promise settles.
   */
  action: (report: (percent: number) => void) => Promise<unknown>;
  /** Runs when the action fails, after the button is back. */
  onError?: (error: unknown) => void;
  /** For work that cannot say how far it is: no number, and a moving bar. */
  indeterminate?: boolean;
  /** Where the button sits along the bar it opens into. Defaults to center. */
  align?: "start" | "center" | "end";
  disabled?: boolean;
  className?: string;
};

export function ProgressButton(props: ProgressButtonProps) {
  const words = useWords();
  const {
    label,
    busyLabel,
    doneLabel = words.done,
    failedLabel = words.failed,
    action,
    onError,
    indeterminate,
    align,
    disabled,
    className,
  } = props;
  const root = useRef<HTMLSpanElement>(null);
  const now = {
    action,
    onError,
    busyLabel,
    doneLabel,
    failedLabel,
    indeterminate,
  };
  const work = useRef(now);
  useEffect(() => {
    work.current = now;
  });
  useEffect(() => progressButton(root.current!, () => work.current), []);

  const { stem, from, to } = labelParts(label, busyLabel);
  return (
    <span
      data-slot="progress-button"
      data-align={align}
      className={className}
      ref={root}
    >
      <button
        type="button"
        data-slot="progress-button-control"
        disabled={disabled}
      >
        <span>{label}</span>
      </button>
      <span data-slot="progress-button-shape" aria-hidden="true">
        <span data-slot="progress-button-fill" />
        <span data-slot="progress-button-disc">
          <svg data-slot="progress-button-tick" viewBox="0 0 24 24">
            <path d="m8.35 12.3 2.7 3 4.45-6.6" />
          </svg>
        </span>
      </span>
      <span data-slot="progress-button-text" dir="auto" aria-hidden="true">
        <span>{stem}</span>
        <span data-slot="progress-button-tail">
          <span data-slot="progress-button-from">{from}</span>
          {to.map((letter, i) => (
            <span
              // oxlint-disable-next-line react/no-array-index-key -- a letter is its place
              key={i}
              data-slot="progress-button-letter"
              style={{ "--index": i } as CSSProperties}
            >
              {letter}
            </span>
          ))}
        </span>
        <span data-slot="progress-button-value" />
      </span>
      <span
        data-slot="progress-button-status"
        role="status"
        className="ui-visually-hidden"
      />
    </span>
  );
}
