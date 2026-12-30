// A button that starts a walk of several steps, and parts into a way back, dots
// and a way on. Painted by the theme's step-nav.css and run by
// @risinghq/ui/step-nav.

import { stepNav } from "@risinghq/ui/step-nav";

import "@risinghq/ui/theme/step-nav.css";
import { useEffect, useRef } from "react";

import { useWords } from "./words.tsx";

export type StepNavProps = {
  /** How many steps there are. */
  count: number;
  /** The step shown, from 0, or null before the start. */
  step: number | null;
  /** Runs with the step to show. Null is back before the start. */
  onStepChange: (step: number | null) => void;
  /** Runs when the button is pressed at the last step. */
  onFinish?: () => void;
  /** Defaults to "Start". */
  startLabel?: string;
  /** Defaults to "Next". */
  nextLabel?: string;
  /** At the last step. Defaults to "Finish". */
  finishLabel?: string;
  /** Names the way back. Defaults to "Back". */
  backLabel?: string;
  /** Read out at each step. Defaults to "Step 1 of 3". */
  stepLabel?: (step: number, count: number) => string;
  className?: string;
};

const LEFT = "M14.5 5 8 12l6.5 7";
const RIGHT = "M9.5 5 16 12l-6.5 7";

export function StepNav(props: StepNavProps) {
  const words = useWords();
  const {
    count,
    step,
    onStepChange,
    onFinish,
    startLabel = words.start,
    nextLabel = words.next,
    finishLabel = words.finish,
    backLabel = words.back,
    stepLabel = words.step,
    className,
  } = props;
  const root = useRef<HTMLSpanElement>(null);
  useEffect(() => stepNav(root.current!), []);
  const isLast = step === count - 1;
  const current = step === null ? startLabel : isLast ? finishLabel : nextLabel;
  const dots = Array.from({ length: count }, (_, index) => index);

  function goOn() {
    if (isLast) onFinish?.();
    else onStepChange(step === null ? 0 : step + 1);
  }

  function goBack() {
    if (step !== null) onStepChange(step === 0 ? null : step - 1);
  }

  return (
    <span
      data-slot="step-nav"
      data-started={step === null ? undefined : ""}
      className={className}
      ref={root}
    >
      <button
        type="button"
        data-slot="step-nav-back"
        aria-label={backLabel}
        inert={step === null}
        onClick={goBack}
      >
        <Chevron path={LEFT} />
      </button>
      <span data-slot="step-nav-dots" aria-hidden="true">
        {dots.map((dot) => (
          <i key={dot} data-current={dot === step ? "" : undefined} />
        ))}
      </span>
      <span data-slot="step-nav-next" aria-hidden="true">
        <span data-slot="step-nav-words">
          <span>{nextLabel}</span>
          <span>{finishLabel}</span>
        </span>
        <Chevron path={RIGHT} />
      </span>
      <button
        type="button"
        data-slot="step-nav-main"
        aria-label={current}
        onClick={goOn}
      >
        <span data-slot="step-nav-start" aria-hidden="true">
          {startLabel}
        </span>
        <span data-slot="step-nav-on" aria-hidden="true">
          <span data-slot="step-nav-words">
            <span data-current={isLast ? undefined : ""}>{nextLabel}</span>
            <span data-current={isLast ? "" : undefined}>{finishLabel}</span>
          </span>
          <Chevron path={RIGHT} />
        </span>
      </button>
      <span role="status" className="ui-visually-hidden">
        {step === null ? "" : stepLabel(step + 1, count)}
      </span>
    </span>
  );
}

const Chevron = (props: { path: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="3.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={props.path} />
  </svg>
);
