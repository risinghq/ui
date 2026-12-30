// Written by scripts/vue-from-solid.ts from packages/solid/src/secret-field.tsx.
// Change that file and run `bun run vue`.

// A field that keeps a secret covered, with a button that shows it for a few
// seconds and copies it meanwhile. Painted by the theme's secret-field.css and
// run by @risinghq/ui/secret-field.

import { coverSecret, secretField } from "@risinghq/ui/secret-field";

import {
  createEffect,
  createMemo,
  createSignal,
  elementRef,
  h,
  part,
} from "./part.ts";

import "@risinghq/ui/theme/letters.css";
import "@risinghq/ui/theme/secret-field.css";

import { useWords } from "./words.ts";

export type SecretFieldProps = {
  /** Names the secret, such as "Card number". */
  label: string;
  /** Spaces part it into the words that change together. */
  value: string;
  /**
   * What is seen while it is covered, with as many words. Defaults to the first
   * and the last word with crosses between them.
   */
  covered?: string;
  /** How long it stays, in ms. Defaults to 4000. */
  hideAfter?: number;
  /** Names the button. Defaults to "Show". */
  showLabel?: string;
  /** Names it while the secret is shown. Defaults to "Copy". */
  copyLabel?: string;
  /** Read out once copied. Defaults to "Copied". */
  copiedLabel?: string;
  /** Read out when the browser refuses to copy. Defaults to "Not copied". */
  failedLabel?: string;
  /** Read out once it is covered again. Defaults to "Hidden". */
  hiddenLabel?: string;
  class?: string;
};

export const SecretField = part<SecretFieldProps>(
  "SecretField",
  {
    props: [
      "label",
      "value",
      "covered",
      "hideAfter",
      "showLabel",
      "copyLabel",
      "copiedLabel",
      "failedLabel",
      "hiddenLabel",
    ],
    booleans: [],
  },
  (props) => {
    const words = useWords();
    const [root, setRoot] = createSignal<HTMLElement>();
    const work = createMemo(() => ({
      value: props.value,
      hideAfter: props.hideAfter ?? 4000,
      showLabel: props.showLabel ?? words.show,
      copyLabel: props.copyLabel ?? words.copy,
      copiedLabel: props.copiedLabel ?? words.copied,
      failedLabel: props.failedLabel ?? words.notCopied,
      hiddenLabel: props.hiddenLabel ?? words.hidden,
    }));
    createEffect(root, (el) => (el ? secretField(el, work) : undefined));

    return () =>
      h(
        "span",
        {
          "data-slot": "secret-field",
          role: "group",
          "aria-label": props.label,
          class: props.class,
          ref: elementRef(setRoot),
        },
        [
          h("span", { "data-slot": "secret-field-covered" }, [
            props.covered ?? coverSecret(props.value),
          ]),
          h("span", {
            "data-slot": "secret-field-text",
            "aria-hidden": "true",
          }),
          h(
            "button",
            {
              type: "button",
              "data-slot": "secret-field-button",
              "aria-label": props.showLabel ?? words.show,
            },
            [
              h(
                "svg",
                {
                  "data-slot": "secret-field-ring",
                  viewBox: "0 0 88 88",
                  fill: "none",
                  stroke: "currentColor",
                  "stroke-width": "4",
                  "stroke-linecap": "round",
                  "aria-hidden": "true",
                },
                [
                  h("path", {
                    pathLength: "1",
                    d: "M44 2h20a22 22 0 0 1 22 22v40a22 22 0 0 1-22 22H24A22 22 0 0 1 2 64V24A22 22 0 0 1 24 2Z",
                  }),
                ],
              ),
              h(
                "svg",
                {
                  "data-slot": "secret-field-icon",
                  "data-of": "show",
                  viewBox: "0 0 24 24",
                  fill: "currentColor",
                  "aria-hidden": "true",
                },
                [
                  h("path", {
                    "fill-rule": "evenodd",
                    d: "M12 4.2C6.7 4.2 2.7 7.7.7 11a2 2 0 0 0 0 2c2 3.3 6 6.8 11.3 6.8s9.3-3.5 11.3-6.8a2 2 0 0 0 0-2c-2-3.3-6-6.8-11.3-6.8Zm0 3.1a4.7 4.7 0 1 1 0 9.4 4.7 4.7 0 0 1 0-9.4Zm0 2.5a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4Z",
                  }),
                ],
              ),
              h(
                "svg",
                {
                  "data-slot": "secret-field-icon",
                  "data-of": "copy",
                  viewBox: "0 0 24 24",
                  fill: "currentColor",
                  "aria-hidden": "true",
                },
                [
                  h("path", {
                    d: "M9.5 1h6v4.5A2.5 2.5 0 0 0 18 8h4v7.5a2 2 0 0 1-2 2h-2.5V12L12 6.5H7.5V3a2 2 0 0 1 2-2Zm7.3.2L21.8 6.5H18a1.2 1.2 0 0 1-1.2-1.2Z",
                  }),
                  h("path", {
                    d: "M4 8h5v4.5A2.5 2.5 0 0 0 11.5 15H16v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2Zm6.5.2 5.2 5.3h-4a1.2 1.2 0 0 1-1.2-1.2Z",
                  }),
                ],
              ),
              h(
                "svg",
                {
                  "data-slot": "secret-field-icon",
                  "data-of": "copied",
                  viewBox: "0 0 24 24",
                  fill: "none",
                  stroke: "currentColor",
                  "stroke-width": "4",
                  "stroke-linecap": "round",
                  "stroke-linejoin": "round",
                  "aria-hidden": "true",
                },
                [h("path", { d: "m4 13 5.5 5.5L20 6" })],
              ),
            ],
          ),
          h("span", {
            "data-slot": "secret-field-status",
            role: "status",
            class: "ui-visually-hidden",
          }),
        ],
      );
  },
);
