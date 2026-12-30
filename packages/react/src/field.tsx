// Labelled form fields on @ui-sdk Field, painted by the theme's
// sheets. FormField frames any control; TextField and TextareaField
// frame the native ones.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/input.css";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  type ValidityKey,
} from "@ui-sdk/react/field";
import { Input } from "@ui-sdk/react/input";
import { Textarea } from "@ui-sdk/react/textarea";
import type { ComponentProps, ReactNode } from "react";

export type FrameProps = {
  label?: ReactNode;
  description?: ReactNode;
  /** An error your code decided, such as a server's. Marks the field invalid. */
  error?: ReactNode;
  /** Messages for the browser's own validation, shown after a submit. */
  messages?: Partial<Record<ValidityKey, ReactNode>>;
  name?: string;
  disabled?: boolean;
  className?: string;
};

/** A label, a control, a description and its errors, tied together. */
export function FormField({
  label,
  description,
  error,
  messages,
  name,
  disabled,
  className,
  children,
}: FrameProps & { children: ReactNode }) {
  const entries = Object.entries(messages ?? {}) as [ValidityKey, ReactNode][];
  return (
    <Field
      name={name}
      disabled={disabled}
      invalid={error ? true : undefined}
      className={className}
    >
      {label ? <FieldLabel>{label}</FieldLabel> : null}
      {children}
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      {error ? <FieldError match>{error}</FieldError> : null}
      {entries.map(([key, message]) => (
        <FieldError key={key} match={key}>
          {message}
        </FieldError>
      ))}
    </Field>
  );
}

export type TextFieldProps = FrameProps &
  Omit<ComponentProps<typeof Input>, "name" | "disabled" | "className">;

export function TextField({
  label,
  description,
  error,
  messages,
  name,
  disabled,
  className,
  ...input
}: TextFieldProps) {
  return (
    <FormField
      {...{ label, description, error, messages, name, disabled, className }}
    >
      <Input {...input} />
    </FormField>
  );
}

export type TextareaFieldProps = FrameProps &
  Omit<ComponentProps<typeof Textarea>, "name" | "disabled" | "className">;

/** A textarea that grows with its text. */
export function TextareaField({
  label,
  description,
  error,
  messages,
  name,
  disabled,
  className,
  ...textarea
}: TextareaFieldProps) {
  return (
    <FormField
      {...{ label, description, error, messages, name, disabled, className }}
    >
      <Textarea {...textarea} />
    </FormField>
  );
}
