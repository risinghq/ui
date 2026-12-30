// A labelled @ui-sdk number input with steppers, painted by the theme's
// sheets. web.css draws the minus and plus icons.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/input.css";
import "@risinghq/ui/theme/number-field.css";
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

import type { FrameProps } from "./field.tsx";
import { SdkField } from "./sdk-frame.tsx";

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
    <SdkField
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
    </SdkField>
  );
}
