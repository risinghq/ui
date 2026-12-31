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
import { useEffect, useRef } from "react";

import { FormField, Input, type FrameProps } from "./field.tsx";
import { useFirst, useOwn } from "./own.ts";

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

export function OtpField({
  value,
  defaultValue = "",
  onValueChange,
  onValueCommit,
  length = 6,
  group = 3,
  pattern = "digits",
  required,
  "aria-label": ariaLabel,
  ...frame
}: OtpFieldProps) {
  const input = useRef<HTMLInputElement>(null);
  const first = useFirst(() => defaultValue);
  const [code, report, keep] = useOwn(value, first, onValueChange);

  function change(text: string) {
    const next = cleanCode(text, pattern, length);
    if (next === code) return;
    report(next);
    if (next.length === length) onValueCommit?.(next);
  }

  useEffect(() => keepCaretAtEnd(input.current!), []);
  useEffect(
    () => onForm(input.current!, ["reset"], () => keep(first)),
    [first, keep],
  );

  const active = nextSlot(code, length);
  return (
    <FormField {...frame}>
      <div data-slot="otp-input">
        {slotRuns(length, group).map((run) => (
          <div data-slot="otp-input-group" aria-hidden="true" key={run[0]}>
            {run.map((index) => (
              <div
                data-slot="otp-input-slot"
                data-active={index === active ? "" : undefined}
                key={index}
              >
                {code[index]}
              </div>
            ))}
          </div>
        ))}
        <Input
          data-slot="otp-input-control"
          inputMode={pattern === "digits" ? "numeric" : "text"}
          autoComplete="one-time-code"
          autoCapitalize="off"
          spellCheck={false}
          pattern={`.{${length}}`}
          value={code}
          onValueChange={change}
          required={required}
          aria-label={ariaLabel}
          ref={input}
        />
      </div>
    </FormField>
  );
}
