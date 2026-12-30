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
} from "@ui-sdk/solid/password-input";
import { omit, type ComponentProps } from "solid-js";

import { FRAME_KEYS, type FrameProps } from "./field.tsx";
import { SdkField } from "./sdk-frame.tsx";
import { useWords } from "./words.tsx";

export type PasswordFieldProps = FrameProps &
  Omit<
    ComponentProps<typeof PasswordInput>,
    "name" | "disabled" | "class" | "children"
  > & {
    placeholder?: string;
  };

export function PasswordField(props: PasswordFieldProps) {
  const words = useWords();
  const rest = omit(props, ...FRAME_KEYS, "placeholder");
  return (
    <SdkField {...props}>
      <PasswordInput {...rest} name={props.name} disabled={props.disabled}>
        <PasswordInputControl placeholder={props.placeholder} />
        <PasswordInputToggle aria-label={words.showPassword} />
      </PasswordInput>
    </SdkField>
  );
}
