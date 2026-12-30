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
import { Show, createEffect, createSignal, untrack } from "solid-js";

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

export function NumberField(props: NumberFieldProps) {
  const words = useWords();
  const first = untrack(() => props.value ?? props.defaultValue ?? null);
  const firstText = untrack(() => writeNumber(first, props.format));
  const [own, setOwn] = createSignal<number | null>(first);
  const [input, setInput] = createSignal<HTMLInputElement>();
  const value = () => (props.value === undefined ? own() : props.value);
  const hasSteppers = () => props.steppers !== false;

  function change(next: number | null) {
    setOwn(next);
    props.onValueChange?.(next);
  }

  createEffect(input, (el) =>
    el
      ? watchNumber(el, {
          value,
          rules: () => ({
            min: props.min,
            max: props.max,
            step: props.step,
            format: props.format,
          }),
          onChange: change,
          onCommit: (next) => props.onValueCommit?.(next),
        })
      : undefined,
  );
  createEffect(input, (el) =>
    el ? onForm(el, ["reset"], () => setOwn(first)) : undefined,
  );
  createEffect(
    () => ({ el: input(), now: value(), format: props.format }),
    ({ el, now, format }) => {
      if (el) showNumber(el, now, format);
    },
  );

  // The form gets the plain number from the hidden input, so the text the
  // reader sees carries no name.
  return (
    <FormField {...props} name={undefined}>
      <div data-slot="number-input">
        <Show when={hasSteppers()}>
          <button
            data-slot="number-input-step"
            data-step="-1"
            type="button"
            tabindex={-1}
            aria-label={words.decrease}
            disabled={props.disabled || isAtEnd(value(), props.min)}
          />
        </Show>
        <Input
          data-slot="number-input-control"
          data-scrub={props.scrub ? "" : undefined}
          role="spinbutton"
          inputmode="decimal"
          autocomplete="off"
          defaultValue={firstText}
          required={props.required}
          placeholder={props.placeholder}
          aria-label={props["aria-label"]}
          aria-valuemin={props.min}
          aria-valuemax={props.max}
          aria-valuenow={value() ?? undefined}
          aria-valuetext={writeNumber(value(), props.format) || undefined}
          ref={setInput}
        />
        <Show when={hasSteppers()}>
          <button
            data-slot="number-input-step"
            data-step="1"
            type="button"
            tabindex={-1}
            aria-label={words.increase}
            disabled={props.disabled || isAtEnd(value(), props.max)}
          />
        </Show>
      </div>
      <Show when={props.name}>
        <input
          type="hidden"
          name={props.name}
          value={value() ?? ""}
          disabled={props.disabled}
        />
      </Show>
    </FormField>
  );
}
