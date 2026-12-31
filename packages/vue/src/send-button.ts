// Written by scripts/vue-from-solid.ts from packages/solid/src/send-button.tsx.
// Change that file and run `bun run vue`.

// A button that counts down before it sends, and takes it back when pressed
// again. Painted by the theme's send-button.css and run by
// @risinghq/ui/send-button.

import { sendButton } from "@risinghq/ui/send-button";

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
import "@risinghq/ui/theme/send-button.css";

import { useWords } from "./words.ts";

export type SendButtonProps = {
  /** Defaults to "Send". */
  label?: string;
  /** Beside the seconds left, and read out. Defaults to "Sending". */
  busyLabel?: string;
  /** What a press does while it counts, read out. Defaults to "Undo". */
  undoLabel?: string;
  /** Read out once it is taken back. Defaults to "Not sent". */
  undoneLabel?: string;
  /** Read out once it is sent. Defaults to "Sent". */
  doneLabel?: string;
  /** Read out when it fails. Defaults to "Failed". */
  failedLabel?: string;
  /** How many seconds it waits. Defaults to 5. */
  delay?: number;
  /** Replaces the arrow. */
  icon?: Child;
  /** Sends. Runs once the wait is over, and is waited for. */
  onSend: () => unknown;
  /** Runs when it is taken back. */
  onUndo?: () => void;
  /** Runs when sending fails, after the button is back. */
  onError?: (error: unknown) => void;
  disabled?: boolean;
  class?: string;
};

export const SendButton = part<SendButtonProps>(
  "SendButton",
  {
    props: [
      "label",
      "busyLabel",
      "undoLabel",
      "undoneLabel",
      "doneLabel",
      "failedLabel",
      "delay",
      "icon",
      "onSend",
      "onUndo",
      "onError",
    ],
    booleans: ["disabled"],
  },
  (props) => {
    const words = useWords();
    const [root, setRoot] = createSignal<HTMLElement>();
    const work = createMemo(() => ({
      label: props.label ?? words.send,
      busyLabel: props.busyLabel ?? words.sending,
      undoLabel: props.undoLabel ?? words.undo,
      undoneLabel: props.undoneLabel ?? words.notSent,
      doneLabel: props.doneLabel ?? words.sent,
      failedLabel: props.failedLabel ?? words.failed,
      delay: props.delay ?? 5,
      onSend: props.onSend,
      onUndo: props.onUndo,
      onError: props.onError,
    }));
    createEffect(root, (el) => (el ? sendButton(el, work) : undefined));
    const label = () => work().label;
    const busyLabel = () => work().busyLabel;

    return () =>
      h(
        "span",
        {
          "data-slot": "send-button",
          class: props.class,
          ref: elementRef(setRoot),
        },
        [
          h(
            "span",
            { "data-slot": "send-button-room", "aria-hidden": "true" },
            [h("span", null, [label()]), h("span", null, [busyLabel()])],
          ),
          h(
            "button",
            {
              type: "button",
              "data-slot": "send-button-control",
              disabled: props.disabled,
            },
            [
              h("span", {
                "data-slot": "send-button-fill",
                "aria-hidden": "true",
              }),
              h("span", { "data-slot": "send-button-label" }, [label()]),
              h(
                "span",
                { "data-slot": "send-button-badge", "aria-hidden": "true" },
                [
                  h("span", { "data-slot": "send-button-count" }, [
                    h("span", { "data-slot": "letters", dir: "auto" }),
                  ]),
                ],
              ),
              h(
                "span",
                { "data-slot": "send-button-busy", "aria-hidden": "true" },
                [busyLabel()],
              ),
              h(
                "span",
                { "data-slot": "send-button-disc", "aria-hidden": "true" },
                [
                  h("span", { "data-of": "send" }, [
                    given(
                      props.icon,
                      (icon) => icon,
                      () => h(Arrow),
                    ),
                  ]),
                  h("span", { "data-of": "undo" }, [h(Undo)]),
                  h("span", { "data-of": "sent" }, [h(Tick)]),
                ],
              ),
            ],
          ),
          h("span", {
            "data-slot": "send-button-status",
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
      "stroke-width": "3.4",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true",
    },
    [h("path", { d: "M12 20.5V4M5 10.6 12 4l7 6.6" })],
  );

const Undo = () =>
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
    [
      h("path", {
        d: "M8.5 4 4 8.5 8.5 13M4.5 8.5h9.8a5.4 5.4 0 0 1 0 10.8H9",
      }),
    ],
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
