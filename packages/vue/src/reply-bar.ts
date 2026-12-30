// Written by scripts/vue-from-solid.ts from packages/solid/src/reply-bar.tsx.
// Change that file and run `bun run vue`.

// A bar of tools whose first one opens it into a field to write in and send.
// Painted by the theme's reply-bar.css and run by @risinghq/ui/reply-bar.

import { replyBar } from "@risinghq/ui/reply-bar";

import { drawn, type Child } from "./component.ts";
import {
  createEffect,
  createMemo,
  createSignal,
  elementRef,
  h,
  part,
} from "./part.ts";

import "@risinghq/ui/theme/reply-bar.css";

import { useWords } from "./words.ts";

export type ReplyBarProps = {
  /** Names the first tool and the field, such as "Write a reply". */
  label: string;
  /** The first tool's icon. Defaults to a speech bubble. */
  icon?: Child;
  /** The other tools: a <button> each, holding an icon, with its own name. */
  children?: Child;
  /** A <button> that stands apart, whose room the open field takes. */
  end?: Child;
  /** Sends the text. The bar is busy until the promise settles. */
  action: (text: string) => Promise<unknown>;
  /** Runs when the action fails. The text is still in the field. */
  onError?: (error: unknown) => void;
  /** Names the send button. Defaults to "Send". */
  sendLabel?: string;
  /** Read out while it sends. Defaults to "Sending". */
  busyLabel?: string;
  /** Read out when it is sent. Defaults to "Sent". */
  doneLabel?: string;
  /** Read out when it fails. Defaults to "Not sent". */
  failedLabel?: string;
  /** Turns the first tool off. */
  disabled?: boolean;
  class?: string;
};

export const ReplyBar = part<ReplyBarProps>(
  "ReplyBar",
  {
    props: [
      "label",
      "icon",
      "end",
      "action",
      "onError",
      "sendLabel",
      "busyLabel",
      "doneLabel",
      "failedLabel",
    ],
    booleans: ["disabled"],
  },
  (props, { slots }) => {
    const words = useWords();
    const [root, setRoot] = createSignal<HTMLElement>();
    const tools = () => drawn(slots, "default");
    const end = () => props.end;
    const work = createMemo(() => ({
      action: props.action,
      onError: props.onError,
      busyLabel: props.busyLabel ?? words.sending,
      doneLabel: props.doneLabel ?? words.sent,
      failedLabel: props.failedLabel ?? words.notSent,
    }));
    createEffect(root, (el) => (el ? replyBar(el, work) : undefined));

    return () =>
      h(
        "span",
        {
          "data-slot": "reply-bar",
          class: props.class,
          ref: elementRef(setRoot),
        },
        [
          h("span", { "data-slot": "reply-bar-bar" }, [
            h(
              "button",
              {
                type: "button",
                "data-slot": "reply-bar-opener",
                "aria-label": props.label,
                "aria-expanded": "false",
                disabled: props.disabled,
              },
              [props.icon ?? h(Bubble)],
            ),
            tools()
              ? h("span", { "data-slot": "reply-bar-tools" }, [tools()])
              : null,
            h("form", { "data-slot": "reply-bar-form", inert: true }, [
              h("input", {
                type: "text",
                "data-slot": "reply-bar-input",
                "aria-label": props.label,
                placeholder: props.label,
                autocomplete: "off",
                enterkeyhint: "send",
              }),
              h(
                "button",
                {
                  type: "submit",
                  "data-slot": "reply-bar-send",
                  "aria-label": props.sendLabel ?? words.send,
                },
                [h(Plane)],
              ),
            ]),
          ]),
          end() ? h("span", { "data-slot": "reply-bar-end" }, [end()]) : null,
          h("span", {
            "data-slot": "reply-bar-status",
            role: "status",
            class: "ui-visually-hidden",
          }),
        ],
      );
  },
);

const Bubble = () =>
  h(
    "svg",
    {
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "2.25",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true",
    },
    [
      h("path", {
        d: "M5 3h14a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-6l-5 4.5V17H5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Z",
      }),
      h("path", { d: "M7.5 8.25h9M7.5 12h5.5", "stroke-width": "1.75" }),
    ],
  );

const Plane = () =>
  h(
    "svg",
    { viewBox: "0 0 24 24", fill: "currentColor", "aria-hidden": "true" },
    [
      h("path", {
        d: "M21.9 1.5 2.3 8.6c-1 .4-1 1.7-.1 2.1l7.3 3.1L20 4.2 10.3 14.6l3.1 7.2c.4.9 1.7.9 2.1-.1L22.6 2.2c.1-.5-.3-.9-.7-.7Z",
      }),
    ],
  );
