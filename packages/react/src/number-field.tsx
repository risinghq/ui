// A labelled number, typed in its own format, with steppers and a label that
// can be dragged like a dial.

import { onForm } from "@risinghq/ui/held";
import {
  isAtEnd,
  showNumber,
  watchNumber,
  writeNumber,
  type NumberRules,
} from "@risinghq/ui/number";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/input.css";
import "@risinghq/ui/theme/number-field.css";
import { useEffect, useRef, useState } from "react";

import { FormField, Input, type FrameProps } from "./field.tsx";
import { useWords } from "./words.tsx";

export type NumberFieldProps = FrameProps &
  NumberRules & {
    /** The number, or null for an empty field. */
    value?: number | null;
    defaultValue?: number | null;
    /** Runs as a typed number becomes valid, and on every step. */
    onValueChange?: (value: number | null) => void;
    /** Runs once typing, a press or a drag ends. */
    onValueCommit?: (value: number | null) => void;
    /** Drag the label sideways to change the value. */
    scrub?: boolean;
    /** Shows the minus and plus buttons. On by default. */
    steppers?: boolean;
    required?: boolean;
    placeholder?: string;
    id?: string;
    /** Names the number when the field has no visible label. */
    "aria-label"?: string;
  };

export function NumberField({
  value,
  defaultValue = null,
  onValueChange,
  onValueCommit,
  min,
  max,
  step,
  format,
  scrub,
  steppers = true,
  required,
  placeholder,
  name,
  disabled,
  "aria-label": ariaLabel,
  ...frame
}: NumberFieldProps) {
  const words = useWords();
  const input = useRef<HTMLInputElement>(null);
  const [first] = useState(value ?? defaultValue);
  const [firstText] = useState(() => writeNumber(first, format));
  const [own, setOwn] = useState(first);
  const now = value === undefined ? own : value;

  function change(next: number | null) {
    setOwn(next);
    onValueChange?.(next);
  }

  const latest = useRef({
    now,
    rules: { min, max, step, format },
    change,
    onValueCommit,
  });
  useEffect(() => {
    latest.current = {
      now,
      rules: { min, max, step, format },
      change,
      onValueCommit,
    };
    showNumber(input.current!, now, format);
  });
  useEffect(
    () =>
      watchNumber(input.current!, {
        value: () => latest.current.now,
        rules: () => latest.current.rules,
        onChange: (next) => latest.current.change(next),
        onCommit: (next) => latest.current.onValueCommit?.(next),
      }),
    [],
  );
  useEffect(
    () => onForm(input.current!, ["reset"], () => setOwn(first)),
    [first],
  );

  // The form gets the plain number from the hidden input, so the text the
  // reader sees carries no name.
  return (
    <FormField {...frame} disabled={disabled}>
      <div data-slot="number-input">
        {steppers ? (
          <button
            data-slot="number-input-step"
            data-step="-1"
            type="button"
            tabIndex={-1}
            aria-label={words.decrease}
            disabled={disabled || isAtEnd(now, min)}
          />
        ) : null}
        <Input
          data-slot="number-input-control"
          data-scrub={scrub ? "" : undefined}
          role="spinbutton"
          inputMode="decimal"
          autoComplete="off"
          defaultValue={firstText}
          required={required}
          placeholder={placeholder}
          aria-label={ariaLabel}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={now ?? undefined}
          aria-valuetext={writeNumber(now, format) || undefined}
          ref={input}
        />
        {steppers ? (
          <button
            data-slot="number-input-step"
            data-step="1"
            type="button"
            tabIndex={-1}
            aria-label={words.increase}
            disabled={disabled || isAtEnd(now, max)}
          />
        ) : null}
      </div>
      {name ? (
        <input
          type="hidden"
          name={name}
          value={now ?? ""}
          disabled={disabled}
        />
      ) : null}
    </FormField>
  );
}
