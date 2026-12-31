// Written by scripts/vue-from-solid.ts from packages/solid/src/confirm-button.tsx.
// Change that file and run `bun run vue`.

// A button that opens into a choice and its confirm button, then says it is
// done. Painted by the theme's confirm-button.css and run by
// @risinghq/ui/confirm-button.

import { confirmButton } from "@risinghq/ui/confirm-button";

import type { Child } from "./component.ts";
import { Chevron } from "./icons.ts";

import "@risinghq/ui/theme/confirm-button.css";

import {
  createEffect,
  createMemo,
  createSignal,
  elementRef,
  h,
  part,
} from "./part.ts";
import { useWords } from "./words.ts";

export type ConfirmOption = {
  value: string;
  label: string;
  /** A small picture before the label, such as a card's logo. */
  icon?: Child;
};

export type ConfirmButtonProps = {
  /** What the button does, such as "Buy". */
  label: string;
  /** What to choose from. A single one is shown as it is, with no list. */
  options: ConfirmOption[];
  value?: string;
  /** Chosen at first. Defaults to the first option. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Names the list for a screen reader, such as "Pay with". */
  choiceLabel: string;
  /** What confirms, such as "Pay". */
  confirmLabel: string;
  /** Read out while it works. Defaults to "Working". */
  busyLabel?: string;
  /** Shown and read out at the end. Defaults to "Done". */
  doneLabel?: string;
  /** Read out when the work fails. Defaults to "Failed". */
  failedLabel?: string;
  /** Starts the work. The button is busy until the promise settles. */
  action: (value: string) => Promise<unknown>;
  /** Runs when the action fails, after the choice is back. */
  onError?: (error: unknown) => void;
  /** The edge that stays where it is. Defaults to center. */
  align?: "start" | "center" | "end";
  disabled?: boolean;
  class?: string;
};

export const ConfirmButton = part<ConfirmButtonProps>(
  "ConfirmButton",
  {
    props: [
      "label",
      "options",
      "value",
      "defaultValue",
      "onValueChange",
      "choiceLabel",
      "confirmLabel",
      "busyLabel",
      "doneLabel",
      "failedLabel",
      "action",
      "onError",
      "align",
    ],
    booleans: ["disabled"],
  },
  (props) => {
    const words = useWords();
    const [root, setRoot] = createSignal<HTMLElement>();
    const options = () => props.options;
    const [picked, setPicked] = createSignal<string>();
    const chosen = createMemo(
      () =>
        props.value ??
        picked() ??
        props.defaultValue ??
        options()[0]?.value ??
        "",
    );
    const doneLabel = () => props.doneLabel ?? words.done;
    const work = createMemo(() => {
      const { action } = props;
      const value = chosen();
      return {
        action: () => action(value),
        onError: props.onError,
        busyLabel: props.busyLabel ?? words.working,
        doneLabel: doneLabel(),
        failedLabel: props.failedLabel ?? words.failed,
      };
    });
    createEffect(root, (el) => (el ? confirmButton(el, work) : undefined));

    function choose(value: string) {
      setPicked(value);
      props.onValueChange?.(value);
    }

    return () =>
      h(
        "span",
        {
          "data-slot": "confirm-button",
          "data-align": props.align,
          class: props.class,
          ref: elementRef(setRoot),
        },
        [
          h("span", { "data-slot": "confirm-button-shape" }, [
            h(
              "button",
              {
                type: "button",
                "data-slot": "confirm-button-trigger",
                disabled: props.disabled,
              },
              [props.label],
            ),
            h(
              "span",
              {
                "data-slot": "confirm-button-panel",
                role: "group",
                "aria-label": props.label,
                tabindex: "-1",
                inert: true,
              },
              [
                h("span", { "data-slot": "confirm-button-choice" }, [
                  h(
                    "span",
                    {
                      "data-slot": "confirm-button-options",
                      "aria-hidden": options().length > 1 ? "true" : undefined,
                    },
                    [
                      options().map((option) =>
                        h(
                          "span",
                          {
                            "data-slot": "confirm-button-option",
                            "data-chosen":
                              option.value === chosen() ? "" : undefined,
                          },
                          [option.icon, h("span", null, [option.label])],
                        ),
                      ),
                    ],
                  ),
                  options().length > 1
                    ? [
                        h(Chevron),
                        h(
                          "select",
                          {
                            "aria-label": props.choiceLabel,
                            onChange: (event) =>
                              choose(
                                (event.currentTarget as HTMLSelectElement)
                                  .value,
                              ),
                          },
                          [
                            options().map((option) =>
                              h(
                                "option",
                                {
                                  value: option.value,
                                  selected: option.value === chosen(),
                                },
                                [option.label],
                              ),
                            ),
                          ],
                        ),
                      ]
                    : null,
                ]),
                h(
                  "button",
                  { type: "button", "data-slot": "confirm-button-go" },
                  [
                    h("span", null, [props.confirmLabel]),
                    h("span", { "data-slot": "confirm-button-track" }),
                  ],
                ),
              ],
            ),
            h("span", { "data-slot": "confirm-button-fill" }),
            h(
              "span",
              { "data-slot": "confirm-button-done", "aria-hidden": "true" },
              [
                h("svg", { viewBox: "0 0 20 20" }, [
                  h("path", {
                    "fill-rule": "evenodd",
                    d: "M10 0a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4.6 7.5-4.9 6.3a1.2 1.2 0 0 1-1.8.1l-2.6-2.7a1.2 1.2 0 0 1 1.7-1.6l1.7 1.7 4-5.2a1.2 1.2 0 0 1 1.9 1.4Z",
                  }),
                ]),
                h("span", null, [doneLabel()]),
              ],
            ),
          ]),
          h("span", {
            "data-slot": "confirm-button-status",
            role: "status",
            class: "ui-visually-hidden",
          }),
        ],
      );
  },
);
