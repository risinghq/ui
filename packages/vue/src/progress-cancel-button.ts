// Written by scripts/vue-from-solid.ts from packages/solid/src/progress-cancel-button.tsx.
// Change that file and run `bun run vue`.

// A button that fills as its work advances, with a round one that buds from its
// end to stop it. Painted by the theme's progress-cancel-button.css and run by
// @risinghq/ui/progress-cancel-button.

import { progressCancelButton } from "@risinghq/ui/progress-cancel-button";

import type { Child } from "./component.ts";
import {
  createEffect,
  createMemo,
  createSignal,
  elementRef,
  given,
  h,
  part,
} from "./part.ts";

import "@risinghq/ui/theme/letters.css";
import "@risinghq/ui/theme/progress-cancel-button.css";

import { useWords } from "./words.ts";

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
  icon?: Child;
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
  class?: string;
};

export const ProgressCancelButton = part<ProgressCancelButtonProps>(
  "ProgressCancelButton",
  {
    props: [
      "label",
      "busyLabel",
      "doneLabel",
      "cancelLabel",
      "cancelledLabel",
      "failedLabel",
      "icon",
      "action",
      "onCancel",
      "onError",
    ],
    booleans: ["indeterminate", "disabled"],
  },
  (props) => {
    const words = useWords();
    const [root, setRoot] = createSignal<HTMLElement>();
    const work = createMemo(() => ({
      busyLabel: props.busyLabel ?? words.working,
      doneLabel: props.doneLabel ?? words.done,
      cancelledLabel: props.cancelledLabel ?? words.cancelled,
      failedLabel: props.failedLabel ?? words.failed,
      action: props.action,
      onCancel: props.onCancel,
      onError: props.onError,
      indeterminate: props.indeterminate,
    }));
    createEffect(root, (el) =>
      el ? progressCancelButton(el, work) : undefined,
    );
    const busyLabel = () => work().busyLabel;
    const doneLabel = () => work().doneLabel;
    const cancelLabel = () => props.cancelLabel ?? words.cancel;

    return () =>
      h(
        "span",
        {
          "data-slot": "progress-cancel-button",
          class: props.class,
          ref: elementRef(setRoot),
        },
        [
          h(
            "span",
            {
              "data-slot": "progress-cancel-button-room",
              "aria-hidden": "true",
            },
            [
              h("span", { "data-label": "label" }, [props.label]),
              h("span", { "data-label": "busy" }, [busyLabel()]),
              h("span", { "data-label": "done" }, [doneLabel()]),
            ],
          ),
          h(
            "svg",
            {
              "data-slot": "progress-cancel-button-picture",
              "aria-hidden": "true",
            },
            [h("path", { "data-slot": "progress-cancel-button-shell" })],
          ),
          h("span", { "data-slot": "progress-cancel-button-face" }, [
            h(
              "span",
              {
                "data-slot": "progress-cancel-button-meter",
                "aria-hidden": "true",
              },
              [
                h("span", { "data-slot": "progress-cancel-button-fill" }, [
                  h(
                    "svg",
                    {
                      viewBox: "0 0 12 200",
                      preserveAspectRatio: "none",
                      "aria-hidden": "true",
                    },
                    [
                      h("path", {
                        d: "M0 0H6Q14 12.5 6 25T6 50T6 75T6 100T6 125T6 150T6 175T6 200H0Z",
                      }),
                    ],
                  ),
                ]),
              ],
            ),
            h(
              "span",
              {
                "data-slot": "progress-cancel-button-disc",
                "aria-hidden": "true",
              },
              [
                h("span", { "data-of": "icon" }, [
                  given(
                    props.icon,
                    (icon) => icon,
                    () => h(Arrow),
                  ),
                ]),
                h("span", { "data-of": "tick" }, [h(Tick)]),
              ],
            ),
            h("span", {
              "data-slot": "letters",
              dir: "auto",
              "aria-hidden": "true",
            }),
            h(
              "span",
              {
                "data-slot": "progress-cancel-button-cross",
                "aria-hidden": "true",
              },
              [h(Cross)],
            ),
          ]),
          h("button", {
            type: "button",
            "data-slot": "progress-cancel-button-control",
            "aria-label": props.label,
            disabled: props.disabled,
          }),
          h("button", {
            type: "button",
            "data-slot": "progress-cancel-button-cancel",
            "aria-label": cancelLabel(),
            inert: true,
          }),
          h("span", {
            "data-slot": "progress-cancel-button-status",
            role: "status",
            class: "ui-visually-hidden",
          }),
        ],
      );
  },
);

const Arrow = () =>
  h(
    "svg",
    {
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "3.2",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true",
    },
    [h("path", { d: "M12 3.5V20m7-6.6-7 6.6-7-6.6" })],
  );

const Tick = () =>
  h(
    "svg",
    {
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "3.4",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true",
    },
    [h("path", { d: "m5 12.6 4.6 4.6L19 7.4" })],
  );

const Cross = () =>
  h(
    "svg",
    {
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "3",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true",
    },
    [h("path", { d: "m5.5 5.5 13 13m0-13-13 13" })],
  );
