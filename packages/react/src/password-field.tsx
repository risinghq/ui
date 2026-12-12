// A labelled @ui-sdk password input with a show and hide toggle, painted by
// the theme's components.css. web.css draws the toggle's eye icon.

import "@risinghq/ui/theme/components.css";
import {
  PasswordInput,
  PasswordInputControl,
  PasswordInputToggle,
} from "@ui-sdk/react/password-input";
import type { ComponentProps } from "react";

import { FormField, type FrameProps } from "./field.tsx";

export type PasswordFieldProps = FrameProps &
  Omit<
    ComponentProps<typeof PasswordInput>,
    "name" | "disabled" | "className" | "children"
  > & {
    placeholder?: string;
  };

export function PasswordField({
  label,
  description,
  error,
  messages,
  name,
  disabled,
  className,
  placeholder,
  ...input
}: PasswordFieldProps) {
  return (
    <FormField
      {...{ label, description, error, messages, name, disabled, className }}
    >
      <PasswordInput {...input} name={name} disabled={disabled}>
        <PasswordInputControl placeholder={placeholder} />
        <PasswordInputToggle />
      </PasswordInput>
    </FormField>
  );
}
