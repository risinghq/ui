// Written by scripts/vue-from-solid.ts from packages/solid/src/confirm-split-button.tsx.
// Change that file and run `bun run vue`.

// A round button that parts into two when pressed: one to confirm and one to
// cancel. Painted by the theme's confirm-split-button.css and run by
// @risinghq/ui/confirm-split-button.

import { confirmSplitButton } from "@risinghq/ui/confirm-split-button";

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

import "@risinghq/ui/theme/confirm-split-button.css";

import { useWords } from "./words.ts";

export type ConfirmSplitButtonProps = {
  /** Names the round button, such as "Delete the draft". */
  label: string;
  /** What the round button shows. Defaults to a bin. */
  icon?: Child;
  /** On the button that acts. Defaults to "Confirm". */
  confirmLabel?: string;
  /** On the button that goes back. Defaults to "Cancel". */
  cancelLabel?: string;
  /** Read out while the action runs. Defaults to "Working". */
  busyLabel?: string;
  /** Read out once it has run. Defaults to "Done". */
  doneLabel?: string;
  /** Read out when it fails. Defaults to "Failed". */
  failedLabel?: string;
  /** What to do. The button waits for the promise it returns, if any. */
  action: () => unknown;
  /** Runs when the action fails, with the two buttons still there. */
  onError?: (error: unknown) => void;
  /** Runs when the question is dropped. */
  onCancel?: () => void;
  disabled?: boolean;
  class?: string;
};

export const ConfirmSplitButton = part<ConfirmSplitButtonProps>(
  "ConfirmSplitButton",
  {
    props: [
      "label",
      "icon",
      "confirmLabel",
      "cancelLabel",
      "busyLabel",
      "doneLabel",
      "failedLabel",
      "action",
      "onError",
      "onCancel",
    ],
    booleans: ["disabled"],
  },
  (props) => {
    const words = useWords();
    const [root, setRoot] = createSignal<HTMLElement>();
    const work = createMemo(() => ({
      action: props.action,
      onError: props.onError,
      onCancel: props.onCancel,
      busyLabel: props.busyLabel ?? words.working,
      doneLabel: props.doneLabel ?? words.done,
      failedLabel: props.failedLabel ?? words.failed,
    }));
    createEffect(root, (el) => (el ? confirmSplitButton(el, work) : undefined));
    const confirmLabel = () => props.confirmLabel ?? words.confirm;
    const cancelLabel = () => props.cancelLabel ?? words.cancel;

    return () =>
      h(
        "span",
        {
          "data-slot": "confirm-split-button",
          class: props.class,
          ref: elementRef(setRoot),
        },
        [
          h(
            "svg",
            {
              "data-slot": "confirm-split-button-picture",
              "aria-hidden": "true",
            },
            [h("path", { "data-slot": "confirm-split-button-shell" })],
          ),
          h(
            "span",
            { "data-slot": "confirm-split-button-face", "aria-hidden": "true" },
            [
              h("i", {
                "data-slot": "confirm-split-button-tint",
                "data-of": "trigger",
              }),
              h("i", {
                "data-slot": "confirm-split-button-tint",
                "data-of": "go",
              }),
              h("i", {
                "data-slot": "confirm-split-button-tint",
                "data-of": "cancel",
              }),
              h("span", { "data-slot": "confirm-split-button-icon" }, [
                given(
                  props.icon,
                  (icon) => icon,
                  () => h(Bin),
                ),
              ]),
              h("span", { "data-slot": "confirm-split-button-go-label" }, [
                confirmLabel(),
              ]),
              h("span", { "data-slot": "confirm-split-button-cancel-label" }, [
                cancelLabel(),
              ]),
            ],
          ),
          h(
            "button",
            {
              type: "button",
              "data-slot": "confirm-split-button-go",
              inert: true,
            },
            [h("span", null, [confirmLabel()])],
          ),
          h(
            "button",
            {
              type: "button",
              "data-slot": "confirm-split-button-cancel",
              inert: true,
            },
            [h("span", null, [cancelLabel()])],
          ),
          h("button", {
            type: "button",
            "data-slot": "confirm-split-button-trigger",
            "aria-label": props.label,
            disabled: props.disabled,
          }),
          h("span", {
            "data-slot": "confirm-split-button-status",
            role: "status",
            class: "ui-visually-hidden",
          }),
        ],
      );
  },
);

const Bin = () =>
  h(
    "svg",
    { viewBox: "0 0 24 24", fill: "currentColor", "aria-hidden": "true" },
    [
      h("path", {
        "fill-rule": "evenodd",
        d: "M9.2 1.5h5.6a1.7 1.7 0 0 1 1.7 1.7v1.3h4.2a1.2 1.2 0 0 1 0 2.5h-.9l-.9 13.1a2.6 2.6 0 0 1-2.6 2.4H7.7a2.6 2.6 0 0 1-2.6-2.4L4.2 7h-.9a1.2 1.2 0 0 1 0-2.5h4.2V3.2a1.7 1.7 0 0 1 1.7-1.7Zm.8 3h4V4h-4ZM8.2 9.5l.5 9.3h1.5l-.4-9.3Zm3.05 0v9.3h1.5V9.5Zm2.95 0-.4 9.3h1.5l.5-9.3Z",
      }),
    ],
  );
