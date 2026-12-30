// Labelled form fields on @ui-sdk Field, painted by the theme's
// sheets. FormField frames any control; TextField and TextareaField
// frame the native ones.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/input.css";
import type { JSX } from "@solidjs/web";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  type ValidityKey,
} from "@ui-sdk/solid/field";
import { Input, type InputOptions } from "@ui-sdk/solid/input";
import { Textarea, type TextareaOptions } from "@ui-sdk/solid/textarea";
import { For, Show, omit } from "solid-js";

export type FrameProps = {
  label?: JSX.Element;
  description?: JSX.Element;
  /** An error your code decided, such as a server's. Marks the field invalid. */
  error?: JSX.Element;
  /** Messages for the browser's own validation, shown after a submit. */
  messages?: Partial<Record<ValidityKey, JSX.Element>>;
  name?: string;
  disabled?: boolean;
  class?: string;
};

/** Frame keys a control-specific field must not pass to its control. */
export const FRAME_KEYS = [
  "label",
  "description",
  "error",
  "messages",
  "name",
  "disabled",
  "class",
] as const;

/** A label, a control, a description and its errors, tied together. */
export function FormField(props: FrameProps & { children: JSX.Element }) {
  const messages = () =>
    Object.entries(props.messages ?? {}) as [ValidityKey, JSX.Element][];
  return (
    <Field
      name={props.name}
      disabled={props.disabled}
      invalid={props.error ? true : undefined}
      class={props.class}
    >
      <Show when={props.label}>
        <FieldLabel>{props.label}</FieldLabel>
      </Show>
      {props.children}
      <Show when={props.description}>
        <FieldDescription>{props.description}</FieldDescription>
      </Show>
      <Show when={props.error}>
        <FieldError match>{props.error}</FieldError>
      </Show>
      <For each={messages()}>
        {([key, message]) => <FieldError match={key}>{message}</FieldError>}
      </For>
    </Field>
  );
}

// The input primitive handles input events itself and drops a caller's
// onInput, so edits are read through onValueChange.
type InputAttrs = Omit<
  JSX.InputHTMLAttributes<HTMLInputElement>,
  "name" | "disabled" | "class" | "onInput"
>;

export type TextFieldProps = FrameProps & InputOptions & InputAttrs;

export function TextField(props: TextFieldProps) {
  const rest = omit(props, ...FRAME_KEYS);
  return (
    <FormField {...props}>
      <Input {...(rest as InputOptions)} />
    </FormField>
  );
}

type TextareaAttrs = Omit<
  JSX.TextareaHTMLAttributes<HTMLTextAreaElement>,
  "name" | "disabled" | "class" | "onSubmit" | "onInput"
>;

export type TextareaFieldProps = FrameProps & TextareaOptions & TextareaAttrs;

/** A textarea that grows with its text. */
export function TextareaField(props: TextareaFieldProps) {
  const rest = omit(props, ...FRAME_KEYS);
  return (
    <FormField {...props}>
      <Textarea {...(rest as TextareaOptions)} />
    </FormField>
  );
}
