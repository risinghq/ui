// The labelled frame around a control that still runs on @ui-sdk, which reads
// its label and errors from @ui-sdk's own field. Every other control uses
// FormField.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/input.css";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@ui-sdk/react/field";
import type { ReactNode } from "react";

import type { FrameProps, ValidityKey } from "./field.tsx";

export function SdkField({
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
