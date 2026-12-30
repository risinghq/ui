// One button for work of several steps. Each press runs the step it names,
// shows its progress, and then names the next one. Painted by the theme's
// progress-steps-button.css and run by @risinghq/ui/progress-steps-button.

import {
  progressStepsButton,
  type ProgressStep,
} from "@risinghq/ui/progress-steps-button";

import "@risinghq/ui/theme/letters.css";
import "@risinghq/ui/theme/progress-steps-button.css";
import { useEffect, useRef } from "react";

import { useWords } from "./words.tsx";

export type { ProgressStep };

export type ProgressStepsButtonProps = {
  /** What each press does, in order. After the last comes the first. */
  steps: readonly ProgressStep[];
  /** Read out when a step fails. Defaults to "Failed". */
  failedLabel?: string;
  /** Runs when a step fails, after the button is back at that step. */
  onError?: (error: unknown) => void;
  /** Runs when the button moves to a step, with its place in `steps`. */
  onStep?: (index: number) => void;
  disabled?: boolean;
  className?: string;
};

export function ProgressStepsButton(props: ProgressStepsButtonProps) {
  const words = useWords();
  const {
    steps,
    failedLabel = words.failed,
    onError,
    onStep,
    disabled,
    className,
  } = props;
  const root = useRef<HTMLSpanElement>(null);
  const now = { steps, failedLabel, onError, onStep };
  const work = useRef(now);
  useEffect(() => {
    work.current = now;
  });
  useEffect(() => progressStepsButton(root.current!, () => work.current), []);

  return (
    <span data-slot="progress-steps-button" className={className} ref={root}>
      <button
        type="button"
        data-slot="progress-steps-button-control"
        disabled={disabled}
      >
        {steps.map((step) => (
          <span key={step.label} data-slot="progress-steps-button-size">
            {step.label}
          </span>
        ))}
      </button>
      <span data-slot="progress-steps-button-meter" aria-hidden="true">
        <span data-slot="letters" dir="auto" />
        <svg data-slot="progress-steps-button-ring">
          <circle data-slot="progress-steps-button-track" />
          <circle data-slot="progress-steps-button-fill" pathLength="100" />
        </svg>
      </span>
      <span
        data-slot="progress-steps-button-status"
        role="status"
        className="ui-visually-hidden"
      />
    </span>
  );
}
