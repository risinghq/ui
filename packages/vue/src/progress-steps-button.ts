// Written by scripts/vue-from-solid.ts from packages/solid/src/progress-steps-button.tsx.
// Change that file and run `bun run vue`.

// One button for work of several steps. Each press runs the step it names,
// shows its progress, and then names the next one. Painted by the theme's
// progress-steps-button.css and run by @risinghq/ui/progress-steps-button.

import {
  progressStepsButton,
  type ProgressStep,
} from "@risinghq/ui/progress-steps-button";

import {
  createEffect,
  createMemo,
  createSignal,
  elementRef,
  h,
  part,
} from "./part.ts";

import "@risinghq/ui/theme/letters.css";
import "@risinghq/ui/theme/progress-steps-button.css";

import { useWords } from "./words.ts";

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

export const ProgressStepsButton = part<ProgressStepsButtonProps>(
  "ProgressStepsButton",
  {
    props: ["steps", "failedLabel", "onError", "onStep"],
    booleans: ["disabled"],
  },
  (props) => {
    const words = useWords();
    const [root, setRoot] = createSignal<HTMLElement>();
    const work = createMemo(() => ({
      steps: props.steps,
      failedLabel: props.failedLabel ?? words.failed,
      onError: props.onError,
      onStep: props.onStep,
    }));
    createEffect(root, (el) =>
      el ? progressStepsButton(el, work) : undefined,
    );

    return () =>
      h(
        "span",
        {
          "data-slot": "progress-steps-button",
          class: props.class,
          ref: elementRef(setRoot),
        },
        [
          h(
            "button",
            {
              type: "button",
              "data-slot": "progress-steps-button-control",
              disabled: props.disabled,
            },
            [
              props.steps.map((step) =>
                h("span", { "data-slot": "progress-steps-button-size" }, [
                  step.label,
                ]),
              ),
            ],
          ),
          h(
            "span",
            {
              "data-slot": "progress-steps-button-meter",
              "aria-hidden": "true",
            },
            [
              h("span", { "data-slot": "letters", dir: "auto" }),
              h("svg", { "data-slot": "progress-steps-button-ring" }, [
                h("circle", { "data-slot": "progress-steps-button-track" }),
                h("circle", {
                  "data-slot": "progress-steps-button-fill",
                  pathLength: "100",
                }),
              ]),
            ],
          ),
          h("span", {
            "data-slot": "progress-steps-button-status",
            role: "status",
            class: "ui-visually-hidden",
          }),
        ],
      );
  },
);
