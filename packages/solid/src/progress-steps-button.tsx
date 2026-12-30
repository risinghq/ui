// One button for work of several steps. Each press runs the step it names,
// shows its progress, and then names the next one. Painted by the theme's
// progress-steps-button.css and run by @risinghq/ui/progress-steps-button.

import {
  progressStepsButton,
  type ProgressStep,
} from "@risinghq/ui/progress-steps-button";

import "@risinghq/ui/theme/letters.css";
import "@risinghq/ui/theme/progress-steps-button.css";
import type { JSX } from "@solidjs/web";
import { createEffect, createMemo, createSignal, For } from "solid-js";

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
  class?: string;
};

export function ProgressStepsButton(
  props: ProgressStepsButtonProps,
): JSX.Element {
  const words = useWords();
  const [root, setRoot] = createSignal<HTMLElement>();
  const work = createMemo(() => ({
    steps: props.steps,
    failedLabel: props.failedLabel ?? words.failed,
    onError: props.onError,
    onStep: props.onStep,
  }));
  createEffect(root, (el) => (el ? progressStepsButton(el, work) : undefined));

  return (
    <span data-slot="progress-steps-button" class={props.class} ref={setRoot}>
      <button
        type="button"
        data-slot="progress-steps-button-control"
        disabled={props.disabled}
      >
        <For each={props.steps}>
          {(step) => (
            <span data-slot="progress-steps-button-size">{step.label}</span>
          )}
        </For>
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
        class="ui-visually-hidden"
      />
    </span>
  );
}
