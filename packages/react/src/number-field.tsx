// A labelled @ui-sdk number input with steppers, painted by the theme's
// components.css. web.css draws the minus and plus icons.

import "@risinghq/ui/theme/components.css";
import { FieldLabel } from "@ui-sdk/react/field";
import {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
  NumberInputScrubArea,
} from "@ui-sdk/react/number-input";
import type { ComponentProps } from "react";

import { FormField, type FrameProps } from "./field.tsx";

export type NumberFieldProps = FrameProps &
  Omit<
    ComponentProps<typeof NumberInput>,
    "name" | "disabled" | "className" | "children"
  > & {
    /** Drag the label sideways to change the value. */
    scrub?: boolean;
    /** Shows the minus and plus buttons. On by default. */
    steppers?: boolean;
  };

export function NumberField({
  label,
  description,
  error,
  messages,
  name,
  disabled,
  className,
  scrub,
  steppers = true,
  ...input
}: NumberFieldProps) {
  return (
    <FormField
      {...{ description, error, messages, name, disabled, className }}
      label={scrub ? undefined : label}
    >
      <NumberInput {...input} name={name} disabled={disabled}>
        {scrub && label ? (
          <NumberInputScrubArea>
            <FieldLabel>{label}</FieldLabel>
          </NumberInputScrubArea>
        ) : null}
        <NumberInputGroup>
          {steppers ? <NumberInputDecrement /> : null}
          <NumberInputControl />
          {steppers ? <NumberInputIncrement /> : null}
        </NumberInputGroup>
      </NumberInput>
    </FormField>
  );
}
