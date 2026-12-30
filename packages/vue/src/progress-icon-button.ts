// Written by scripts/vue-from-solid.ts from packages/solid/src/progress-icon-button.tsx.
// Change that file and run `bun run vue`.

// A round icon button with a ring that fills while its work runs, then a tick.
// Painted by the theme's progress-icon-button.css and run by
// @risinghq/ui/progress-icon-button.

import { progressIconButton } from "@risinghq/ui/progress-icon-button";

import { type Child } from "./component.ts";
import {
  createEffect,
  createMemo,
  createSignal,
  elementRef,
  h,
  part,
} from "./part.ts";

import "@risinghq/ui/theme/burst.css";
import "@risinghq/ui/theme/progress-icon-button.css";

import { useWords } from "./words.ts";

export type ProgressIconButtonProps = {
  /** Names the button, such as "Download". */
  label: string;
  /** The icon at rest, such as an `<Icon>`. */
  icon: Child;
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
  class?: string;
};

export const ProgressIconButton = part<ProgressIconButtonProps>(
  "ProgressIconButton",
  {
    props: [
      "label",
      "icon",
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
    createEffect(root, (el) => (el ? progressIconButton(el, work) : undefined));

    return () =>
      h(
        "span",
        {
          "data-slot": "progress-icon-button",
          class: props.class,
          ref: elementRef(setRoot),
        },
        [
          h(
            "svg",
            { "data-slot": "progress-icon-button-ring", "aria-hidden": "true" },
            [
              h("circle", { "data-slot": "progress-icon-button-track" }),
              h("circle", {
                "data-slot": "progress-icon-button-fill",
                pathLength: "100",
              }),
            ],
          ),
          h(
            "button",
            {
              type: "button",
              "data-slot": "progress-icon-button-control",
              "aria-label": props.label,
              disabled: props.disabled,
            },
            [
              h(
                "span",
                {
                  "data-slot": "progress-icon-button-icon",
                  "aria-hidden": "true",
                },
                [props.icon],
              ),
              h(
                "span",
                {
                  "data-slot": "progress-icon-button-disc",
                  "aria-hidden": "true",
                },
                [
                  h(
                    "svg",
                    {
                      "data-slot": "progress-icon-button-tick",
                      viewBox: "0 0 24 24",
                    },
                    [h("path", { d: "m7.4 12.7 3.1 3.6 6-8.9" })],
                  ),
                ],
              ),
            ],
          ),
          h("span", {
            "data-slot": "progress-icon-button-status",
            role: "status",
            class: "ui-visually-hidden",
          }),
        ],
      );
  },
);
