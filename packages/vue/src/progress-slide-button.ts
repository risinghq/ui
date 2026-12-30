// Written by scripts/vue-from-solid.ts from packages/solid/src/progress-slide-button.tsx.
// Change that file and run `bun run vue`.

// A button whose label, progress bar and result slide through it in turn.
// Painted by the theme's progress-slide-button.css and run by
// @risinghq/ui/progress-slide-button.

import { progressSlideButton } from "@risinghq/ui/progress-slide-button";

import {
  createEffect,
  createMemo,
  createSignal,
  elementRef,
  h,
  part,
} from "./part.ts";

import "@risinghq/ui/theme/progress-slide-button.css";

import { useWords } from "./words.ts";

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
  class?: string;
};

export const ProgressSlideButton = part<ProgressSlideButtonProps>(
  "ProgressSlideButton",
  {
    props: [
      "label",
      "busyLabel",
      "doneLabel",
      "failedLabel",
      "action",
      "onError",
    ],
    booleans: ["indeterminate", "disabled"],
  },
  (props) => {
    const words = useWords();
    const [root, setRoot] = createSignal<HTMLElement>();
    const work = createMemo(() => ({
      action: props.action,
      onError: props.onError,
      busyLabel: props.busyLabel,
      doneLabel: props.doneLabel ?? words.done,
      failedLabel: props.failedLabel ?? words.failed,
      indeterminate: props.indeterminate,
    }));
    createEffect(root, (el) =>
      el ? progressSlideButton(el, work) : undefined,
    );

    return () =>
      h(
        "span",
        {
          "data-slot": "progress-slide-button",
          class: props.class,
          ref: elementRef(setRoot),
        },
        [
          h(
            "button",
            {
              type: "button",
              "data-slot": "progress-slide-button-control",
              "aria-label": props.label,
              disabled: props.disabled,
            },
            [
              h("span", { "data-slot": "progress-slide-button-label" }, [
                props.label,
              ]),
              h(
                "span",
                {
                  "data-slot": "progress-slide-button-done",
                  "aria-hidden": "true",
                },
                [
                  h("span", { "data-slot": "progress-slide-button-tick" }, [
                    h("svg", { viewBox: "0 0 24 24" }, [
                      h("path", { d: "m8 12.4 2.9 3.2 5-7.1" }),
                    ]),
                  ]),
                  h("span", { "data-slot": "progress-slide-button-word" }, [
                    props.doneLabel ?? words.done,
                  ]),
                ],
              ),
            ],
          ),
          h(
            "span",
            { "data-slot": "progress-slide-button-bar", "aria-hidden": "true" },
            [h("span", { "data-slot": "progress-slide-button-fill" })],
          ),
          h("span", {
            "data-slot": "progress-slide-button-status",
            role: "status",
            class: "ui-visually-hidden",
          }),
        ],
      );
  },
);
