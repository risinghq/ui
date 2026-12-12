// A labelled @ui-sdk password input with a show and hide toggle, painted by
// the theme's components.css. web.css draws the toggle's eye icon.

import "@risinghq/ui/theme/components.css";
import {
  PasswordInput,
  PasswordInputControl,
  PasswordInputToggle,
} from "@ui-sdk/vue/password-input";
import { h } from "vue";

import { component, type PropsOf } from "./component.ts";
import { frame, splitFrame, type FrameProps } from "./field.ts";

export type PasswordFieldProps = FrameProps &
  Omit<PropsOf<typeof PasswordInput>, "name" | "disabled" | "class"> & {
    placeholder?: string;
  };

export const PasswordField = component<PasswordFieldProps>(
  (props) => {
    const { frame: f, control } = splitFrame(props);
    const { placeholder, ...input } = control;
    return frame(
      f,
      h(PasswordInput, { ...input, name: f.name, disabled: f.disabled }, () => [
        h(PasswordInputControl, { placeholder }),
        h(PasswordInputToggle),
      ]),
    );
  },
  ["disabled"],
);
