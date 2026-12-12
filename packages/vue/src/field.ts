// Labelled form fields on @ui-sdk Field, painted by the theme's
// components.css. FormField frames any control; TextField and TextareaField
// frame the native ones.

import "@risinghq/ui/theme/components.css";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  type ValidityKey,
} from "@ui-sdk/vue/field";
import { Input } from "@ui-sdk/vue/input";
import { Textarea } from "@ui-sdk/vue/textarea";
import { h } from "vue";

import { component, type Child, type PropsOf } from "./component.ts";

export type FrameProps = {
  label?: Child;
  description?: Child;
  /** An error your code decided, such as a server's. Marks the field invalid. */
  error?: Child;
  /** Messages for the browser's own validation, shown after a submit. */
  messages?: Partial<Record<ValidityKey, Child>>;
  name?: string;
  disabled?: boolean;
  class?: unknown;
};

/** The frame's own props, split from the control's. */
export function splitFrame<P extends FrameProps>(props: P) {
  const { label, description, error, messages, name, disabled, ...control } =
    props;
  const own = {
    label,
    description,
    error,
    messages,
    name,
    disabled,
    class: props.class,
  };
  delete (control as { class?: unknown }).class;
  return { frame: own, control };
}

/** Renders the frame around `control`. */
export function frame(props: FrameProps, control: Child) {
  const { label, description, error, messages, name, disabled } = props;
  const entries = Object.entries(messages ?? {}) as [ValidityKey, Child][];
  return h(
    Field,
    { name, disabled, invalid: error ? true : undefined, class: props.class },
    () => [
      label ? h(FieldLabel, () => [label]) : null,
      control,
      description ? h(FieldDescription, () => [description]) : null,
      error ? h(FieldError, { match: true }, () => [error]) : null,
      ...entries.map(([key, message]) =>
        h(FieldError, { key, match: key }, () => [message]),
      ),
    ],
  );
}

/** A label, a control, a description and its errors, tied together. */
export const FormField = component<FrameProps>(
  (props, { slots }) => frame(props, slots.default?.()),
  ["disabled"],
);

export type TextFieldProps = FrameProps &
  Omit<PropsOf<typeof Input>, "name" | "disabled" | "class">;

export const TextField = component<TextFieldProps>(
  (props) => {
    const { frame: f, control } = splitFrame(props);
    return frame(f, h(Input, control));
  },
  ["disabled"],
);

export type TextareaFieldProps = FrameProps &
  Omit<PropsOf<typeof Textarea>, "name" | "disabled" | "class">;

/** A textarea that grows with its text. */
export const TextareaField = component<TextareaFieldProps>(
  (props) => {
    const { frame: f, control } = splitFrame(props);
    return frame(f, h(Textarea, control));
  },
  ["disabled"],
);
