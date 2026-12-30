// Written by scripts/vue-from-solid.ts from packages/solid/src/otp-field.tsx.
// Change that file and run `bun run vue`.

// A labelled one-time code: one native input over the slots that draw what was
// typed, so pasting and a phone's suggested code work as in any input.

import {
  cleanCode,
  keepCaretAtEnd,
  nextSlot,
  slotRuns,
  type CodePattern,
} from "@risinghq/ui/code";
import { onForm } from "@risinghq/ui/held";

import { FormField, Input, type FrameProps } from "./field.ts";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/otp-field.css";

import {
  createEffect,
  createSignal,
  elementRef,
  h,
  omit,
  part,
} from "./part.ts";

export type { CodePattern } from "@risinghq/ui/code";

export type OtpFieldProps = FrameProps & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Runs with the whole code once every slot is full. */
  onValueCommit?: (value: string) => void;
  /** How many characters the code has. Defaults to 6. */
  length?: number;
  /** Slots per group; a dash sits between groups. Defaults to 3. */
  group?: number;
  /** What a slot takes: digits by default, or a regular expression that each
   * character must match. */
  pattern?: CodePattern;
  required?: boolean;
  id?: string;
  /** Names the code when the field has no visible label. */
  "aria-label"?: string;
};

export const OtpField = part<OtpFieldProps>(
  "OtpField",
  {
    props: [
      "value",
      "defaultValue",
      "onValueChange",
      "onValueCommit",
      "length",
      "group",
      "pattern",
      "id",
    ],
    booleans: ["required"],
  },
  (props) => {
    const length = () => props.length ?? 6;
    const pattern = () => props.pattern ?? "digits";
    const first = (() => props.defaultValue ?? "")();
    const [own, setOwn] = createSignal(first);
    const [input, setInput] = createSignal<HTMLInputElement>();
    const code = () => props.value ?? own();

    function change(text: string) {
      const next = cleanCode(text, pattern(), length());
      if (next === code()) return;
      setOwn(next);
      props.onValueChange?.(next);
      if (next.length === length()) props.onValueCommit?.(next);
    }

    createEffect(input, (el) => (el ? keepCaretAtEnd(el) : undefined));
    createEffect(input, (el) =>
      el ? onForm(el, ["reset"], () => setOwn(first)) : undefined,
    );

    return () =>
      h(FormField, { ...omit(props) }, () => [
        h("div", { "data-slot": "otp-input" }, [
          slotRuns(length(), props.group ?? 3).map((run) =>
            h(
              "div",
              { "data-slot": "otp-input-group", "aria-hidden": "true" },
              [
                run.map((index) =>
                  h(
                    "div",
                    {
                      "data-slot": "otp-input-slot",
                      "data-active":
                        index === nextSlot(code(), length()) ? "" : undefined,
                    },
                    [code()[index]],
                  ),
                ),
              ],
            ),
          ),
          h(Input, {
            "data-slot": "otp-input-control",
            inputmode: pattern() === "digits" ? "numeric" : "text",
            autocomplete: "one-time-code",
            autocapitalize: "off",
            spellcheck: "false",
            pattern: `.{${length()}}`,
            value: code(),
            onValueChange: change,
            required: props.required,
            "aria-label": props["aria-label"],
            ref: elementRef(setInput),
          }),
        ]),
      ]);
  },
);
