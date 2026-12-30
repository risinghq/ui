// A button that fills as its work advances, with a round one that buds from its
// end to stop it. Painted by the theme's progress-cancel-button.css and run by
// @risinghq/ui/progress-cancel-button.

import { progressCancelButton } from "@risinghq/ui/progress-cancel-button";

import "@risinghq/ui/theme/letters.css";
import "@risinghq/ui/theme/progress-cancel-button.css";
import { useEffect, useRef, type ReactNode } from "react";

import { useWords } from "./words.tsx";

export type ProgressCancelButtonProps = {
  label: string;
  /** While the work runs, such as "Updating". Defaults to "Working". */
  busyLabel?: string;
  /** Once it is done. Defaults to "Done". */
  doneLabel?: string;
  /** Names the round button. Defaults to "Cancel". */
  cancelLabel?: string;
  /** Read out once it is stopped. Defaults to "Cancelled". */
  cancelledLabel?: string;
  /** Read out when it fails. Defaults to "Failed". */
  failedLabel?: string;
  /** Replaces the arrow. */
  icon?: ReactNode;
  /**
   * Starts the work. Call `report` with a percentage as it advances. The
   * button is busy until the promise settles. `signal` aborts when the round
   * button is pressed: stop the work then.
   */
  action: (
    report: (percent: number) => void,
    signal: AbortSignal,
  ) => Promise<unknown>;
  /** Runs when the round button stops the work. */
  onCancel?: () => void;
  /** Runs when the action fails, after the button is back. */
  onError?: (error: unknown) => void;
  /** The work cannot say how far it is. */
  indeterminate?: boolean;
  disabled?: boolean;
  className?: string;
};

export function ProgressCancelButton(props: ProgressCancelButtonProps) {
  const words = useWords();
  const {
    label,
    busyLabel = words.working,
    doneLabel = words.done,
    cancelLabel = words.cancel,
    cancelledLabel = words.cancelled,
    failedLabel = words.failed,
    icon,
    action,
    onCancel,
    onError,
    indeterminate,
    disabled,
    className,
  } = props;
  const root = useRef<HTMLSpanElement>(null);
  const now = {
    label,
    busyLabel,
    doneLabel,
    cancelledLabel,
    failedLabel,
    action,
    onCancel,
    onError,
    indeterminate,
  };
  const work = useRef(now);
  useEffect(() => {
    work.current = now;
  });
  useEffect(() => progressCancelButton(root.current!, () => work.current), []);

  return (
    <span data-slot="progress-cancel-button" className={className} ref={root}>
      <span data-slot="progress-cancel-button-room" aria-hidden="true">
        <span data-label="label">{label}</span>
        <span data-label="busy">{busyLabel}</span>
        <span data-label="done">{doneLabel}</span>
      </span>
      <svg data-slot="progress-cancel-button-picture" aria-hidden="true">
        <path data-slot="progress-cancel-button-shell" />
      </svg>
      <span data-slot="progress-cancel-button-face">
        <span data-slot="progress-cancel-button-meter" aria-hidden="true">
          <span data-slot="progress-cancel-button-fill">
            <svg
              viewBox="0 0 12 200"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path d="M0 0H6Q14 12.5 6 25T6 50T6 75T6 100T6 125T6 150T6 175T6 200H0Z" />
            </svg>
          </span>
        </span>
        <span data-slot="progress-cancel-button-disc" aria-hidden="true">
          <span data-of="icon">{icon ?? <Arrow />}</span>
          <span data-of="tick">
            <Tick />
          </span>
        </span>
        <span data-slot="letters" dir="auto" aria-hidden="true" />
        <span data-slot="progress-cancel-button-cross" aria-hidden="true">
          <Cross />
        </span>
      </span>
      <button
        type="button"
        data-slot="progress-cancel-button-control"
        aria-label={label}
        disabled={disabled}
      />
      <button
        type="button"
        data-slot="progress-cancel-button-cancel"
        aria-label={cancelLabel}
        inert
      />
      <span
        data-slot="progress-cancel-button-status"
        role="status"
        className="ui-visually-hidden"
      />
    </span>
  );
}

const Arrow = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="3.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M12 3.5V20m7-6.6-7 6.6-7-6.6" />
  </svg>
);

const Tick = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="3.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="m5 12.6 4.6 4.6L19 7.4" />
  </svg>
);

const Cross = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="m5.5 5.5 13 13m0-13-13 13" />
  </svg>
);
