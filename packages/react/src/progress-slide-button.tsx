// A button whose label, progress bar and result slide through it in turn.
// Painted by the theme's progress-slide-button.css and run by
// @risinghq/ui/progress-slide-button.

import { progressSlideButton } from "@risinghq/ui/progress-slide-button";

import "@risinghq/ui/theme/progress-slide-button.css";
import { useEffect, useRef } from "react";

import { useWords } from "./words.tsx";

export type ProgressSlideButtonProps = {
  /** What the button does, such as "Back up". */
  label: string;
  /** Read out while it works, such as "Backing up". */
  busyLabel: string;
  /** Shown beside the tick when the work ends. Defaults to "Done". */
  doneLabel?: string;
  /** Read out when the work fails. Defaults to "Failed". */
  failedLabel?: string;
  /**
   * Starts the work. Call `report` with a percentage as it advances. The
   * button is busy until the promise settles.
   */
  action: (report: (percent: number) => void) => Promise<unknown>;
  /** Runs when the action fails, after the button is back. */
  onError?: (error: unknown) => void;
  /** For work that cannot say how far it is. */
  indeterminate?: boolean;
  disabled?: boolean;
  className?: string;
};

export function ProgressSlideButton(props: ProgressSlideButtonProps) {
  const words = useWords();
  const {
    label,
    busyLabel,
    doneLabel = words.done,
    failedLabel = words.failed,
    action,
    onError,
    indeterminate,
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
  useEffect(() => progressSlideButton(root.current!, () => work.current), []);

  return (
    <span data-slot="progress-slide-button" className={className} ref={root}>
      <button
        type="button"
        data-slot="progress-slide-button-control"
        aria-label={label}
        disabled={disabled}
      >
        <span data-slot="progress-slide-button-label">{label}</span>
        <span data-slot="progress-slide-button-done" aria-hidden="true">
          <span data-slot="progress-slide-button-tick">
            <svg viewBox="0 0 24 24">
              <path d="m8 12.4 2.9 3.2 5-7.1" />
            </svg>
          </span>
          <span data-slot="progress-slide-button-word">{doneLabel}</span>
        </span>
      </button>
      <span data-slot="progress-slide-button-bar" aria-hidden="true">
        <span data-slot="progress-slide-button-fill" />
      </span>
      <span
        data-slot="progress-slide-button-status"
        role="status"
        className="ui-visually-hidden"
      />
    </span>
  );
}
