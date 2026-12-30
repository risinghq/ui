// A labelled @ui-sdk password input with a show and hide toggle, painted by
// the theme's sheets. web.css draws the toggle's eye icon.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/input.css";
import "@risinghq/ui/theme/password-field.css";
import {
  PasswordInput,
  PasswordInputControl,
  PasswordInputToggle,
} from "@ui-sdk/react/password-input";
import type { ComponentProps } from "react";

import type { FrameProps } from "./field.tsx";
import { SdkField } from "./sdk-frame.tsx";
import { useWords } from "./words.tsx";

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
  const words = useWords();
  return (
    <SdkField
      {...{ label, description, error, messages, name, disabled, className }}
    >
      <PasswordInput {...input} name={name} disabled={disabled}>
        <PasswordInputControl placeholder={placeholder} />
        <PasswordInputToggle aria-label={words.showPassword} />
      </PasswordInput>
    </SdkField>
  );
}
