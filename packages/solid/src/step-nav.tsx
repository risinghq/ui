// A button that starts a walk of several steps, and parts into a way back, dots
// and a way on. Painted by the theme's step-nav.css and run by
// @risinghq/ui/step-nav.

import { stepNav } from "@risinghq/ui/step-nav";

import "@risinghq/ui/theme/step-nav.css";
import type { JSX } from "@solidjs/web";
import { createEffect, createSignal, For } from "solid-js";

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
  class?: string;
};

const LEFT = "M14.5 5 8 12l6.5 7";
const RIGHT = "M9.5 5 16 12l-6.5 7";

export function StepNav(props: StepNavProps): JSX.Element {
  const words = useWords();
  const [root, setRoot] = createSignal<HTMLElement>();
  createEffect(root, (el) => (el ? stepNav(el) : undefined));
  const startLabel = () => props.startLabel ?? words.start;
  const nextLabel = () => props.nextLabel ?? words.next;
  const finishLabel = () => props.finishLabel ?? words.finish;
  const backLabel = () => props.backLabel ?? words.back;
  const stepLabel = () => props.stepLabel ?? words.step;
  const isLast = () => props.step === props.count - 1;
  const current = () =>
    props.step === null ? startLabel() : isLast() ? finishLabel() : nextLabel();
  const dots = () => Array.from({ length: props.count }, (_, index) => index);

  function goOn() {
    if (isLast()) props.onFinish?.();
    else props.onStepChange(props.step === null ? 0 : props.step + 1);
  }

  function goBack() {
    if (props.step !== null)
      props.onStepChange(props.step === 0 ? null : props.step - 1);
  }

  return (
    <span
      data-slot="step-nav"
      data-started={props.step === null ? undefined : ""}
      class={props.class}
      ref={setRoot}
    >
      <button
        type="button"
        data-slot="step-nav-back"
        aria-label={backLabel()}
        inert={props.step === null}
        onClick={goBack}
      >
        <Chevron path={LEFT} />
      </button>
      <span data-slot="step-nav-dots" aria-hidden="true">
        <For each={dots()}>
          {(dot) => <i data-current={dot === props.step ? "" : undefined} />}
        </For>
      </span>
      <span data-slot="step-nav-next" aria-hidden="true">
        <span data-slot="step-nav-words">
          <span>{nextLabel()}</span>
          <span>{finishLabel()}</span>
        </span>
        <Chevron path={RIGHT} />
      </span>
      <button
        type="button"
        data-slot="step-nav-main"
        aria-label={current()}
        onClick={goOn}
      >
        <span data-slot="step-nav-start" aria-hidden="true">
          {startLabel()}
        </span>
        <span data-slot="step-nav-on" aria-hidden="true">
          <span data-slot="step-nav-words">
            <span data-current={isLast() ? undefined : ""}>{nextLabel()}</span>
            <span data-current={isLast() ? "" : undefined}>
              {finishLabel()}
            </span>
          </span>
          <Chevron path={RIGHT} />
        </span>
      </button>
      <span role="status" class="ui-visually-hidden">
        {props.step === null ? "" : stepLabel()(props.step + 1, props.count)}
      </span>
    </span>
  );
}

const Chevron = (props: { path: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="3.4"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d={props.path} />
  </svg>
);
