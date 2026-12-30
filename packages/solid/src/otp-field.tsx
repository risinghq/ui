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

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/otp-field.css";
import { For, createEffect, createSignal, untrack } from "solid-js";

import { FormField, Input, type FrameProps } from "./field.tsx";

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

export function OtpField(props: OtpFieldProps) {
  const length = () => props.length ?? 6;
  const pattern = () => props.pattern ?? "digits";
  const first = untrack(() => props.defaultValue ?? "");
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

  return (
    <FormField {...props}>
      <div data-slot="otp-input">
        <For each={slotRuns(length(), props.group ?? 3)}>
          {(run) => (
            <div data-slot="otp-input-group" aria-hidden="true">
              <For each={run}>
                {(index) => (
                  <div
                    data-slot="otp-input-slot"
                    data-active={
                      index === nextSlot(code(), length()) ? "" : undefined
                    }
                  >
                    {code()[index]}
                  </div>
                )}
              </For>
            </div>
          )}
        </For>
        <Input
          data-slot="otp-input-control"
          inputmode={pattern() === "digits" ? "numeric" : "text"}
          autocomplete="one-time-code"
          autocapitalize="off"
          spellcheck="false"
          pattern={`.{${length()}}`}
          value={code()}
          onValueChange={change}
          required={props.required}
          aria-label={props["aria-label"]}
          ref={setInput}
        />
      </div>
    </FormField>
  );
}
