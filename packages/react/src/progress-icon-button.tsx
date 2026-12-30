// A round icon button with a ring that fills while its work runs, then a tick.
// Painted by the theme's progress-icon-button.css and run by
// @risinghq/ui/progress-icon-button.

import { progressIconButton } from "@risinghq/ui/progress-icon-button";

import "@risinghq/ui/theme/burst.css";
import "@risinghq/ui/theme/progress-icon-button.css";
import { useEffect, useRef, type ReactNode } from "react";

import { useWords } from "./words.tsx";

export type ProgressIconButtonProps = {
  /** Names the button, such as "Download". */
  label: string;
  /** The icon at rest, such as an `<Icon>`. */
  icon: ReactNode;
  /** Read out while it works, such as "Downloading". */
  busyLabel: string;
  /** Read out when the work ends. Defaults to "Done". */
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

export function ProgressIconButton(props: ProgressIconButtonProps) {
  const words = useWords();
  const {
    label,
    icon,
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
  useEffect(() => progressIconButton(root.current!, () => work.current), []);

  return (
    <span data-slot="progress-icon-button" className={className} ref={root}>
      <svg data-slot="progress-icon-button-ring" aria-hidden="true">
        <circle data-slot="progress-icon-button-track" />
        <circle data-slot="progress-icon-button-fill" pathLength="100" />
      </svg>
      <button
        type="button"
        data-slot="progress-icon-button-control"
        aria-label={label}
        disabled={disabled}
      >
        <span data-slot="progress-icon-button-icon" aria-hidden="true">
          {icon}
        </span>
        <span data-slot="progress-icon-button-disc" aria-hidden="true">
          <svg data-slot="progress-icon-button-tick" viewBox="0 0 24 24">
            <path d="m7.4 12.7 3.1 3.6 6-8.9" />
          </svg>
        </span>
      </button>
      <span
        data-slot="progress-icon-button-status"
        role="status"
        className="ui-visually-hidden"
      />
    </span>
  );
}
