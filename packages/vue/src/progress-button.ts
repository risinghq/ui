// Written by scripts/vue-from-solid.ts from packages/solid/src/progress-button.tsx.
// Change that file and run `bun run vue`.

// A button that becomes the progress bar of what it started, then a tick.
// Painted by the theme's progress-button.css and run by
// @risinghq/ui/progress-button.

import { labelParts, progressButton } from "@risinghq/ui/progress-button";

import {
  createEffect,
  createMemo,
  createSignal,
  elementRef,
  h,
  part,
} from "./part.ts";

import "@risinghq/ui/theme/burst.css";
import "@risinghq/ui/theme/progress-button.css";

import { useWords } from "./words.ts";

export type ProgressButtonProps = {
  /** What the button does, such as "Update". */
  label: string;
  /** While it works, such as "Updating". The letters both share stay put. */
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
  /** For work that cannot say how far it is: no number, and a moving bar. */
  indeterminate?: boolean;
  /** Where the button sits along the bar it opens into. Defaults to center. */
  align?: "start" | "center" | "end";
  disabled?: boolean;
  class?: string;
};

export const ProgressButton = part<ProgressButtonProps>(
  "ProgressButton",
  {
    props: [
      "label",
      "busyLabel",
      "doneLabel",
      "failedLabel",
      "action",
      "onError",
      "align",
    ],
    booleans: ["indeterminate", "disabled"],
  },
  (props) => {
    const words = useWords();
    const [root, setRoot] = createSignal<HTMLElement>();
    const parts = createMemo(() => labelParts(props.label, props.busyLabel));
    const work = createMemo(() => ({
      action: props.action,
      onError: props.onError,
      busyLabel: props.busyLabel,
      doneLabel: props.doneLabel ?? words.done,
      failedLabel: props.failedLabel ?? words.failed,
      indeterminate: props.indeterminate,
    }));
    createEffect(root, (el) => (el ? progressButton(el, work) : undefined));

    return () =>
      h(
        "span",
        {
          "data-slot": "progress-button",
          "data-align": props.align,
          class: props.class,
          ref: elementRef(setRoot),
        },
        [
          h(
            "button",
            {
              type: "button",
              "data-slot": "progress-button-control",
              disabled: props.disabled,
            },
            [h("span", null, [props.label])],
          ),
          h(
            "span",
            { "data-slot": "progress-button-shape", "aria-hidden": "true" },
            [
              h("span", { "data-slot": "progress-button-fill" }),
              h("span", { "data-slot": "progress-button-disc" }, [
                h(
                  "svg",
                  { "data-slot": "progress-button-tick", viewBox: "0 0 24 24" },
                  [h("path", { d: "m8.35 12.3 2.7 3 4.45-6.6" })],
                ),
              ]),
            ],
          ),
          h(
            "span",
            {
              "data-slot": "progress-button-text",
              dir: "auto",
              "aria-hidden": "true",
            },
            [
              h("span", null, [parts().stem]),
              h("span", { "data-slot": "progress-button-tail" }, [
                h("span", { "data-slot": "progress-button-from" }, [
                  parts().from,
                ]),
                parts().to.map((letter, i) =>
                  h(
                    "span",
                    {
                      "data-slot": "progress-button-letter",
                      style: { "--index": i },
                    },
                    [letter],
                  ),
                ),
              ]),
              h("span", { "data-slot": "progress-button-value" }),
            ],
          ),
          h("span", {
            "data-slot": "progress-button-status",
            role: "status",
            class: "ui-visually-hidden",
          }),
        ],
      );
  },
);
