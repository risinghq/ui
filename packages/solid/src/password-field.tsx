// A labelled password input with a button that shows what was typed.

import { onForm } from "@risinghq/ui/held";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/input.css";
import "@risinghq/ui/theme/password-field.css";
import { createEffect, createSignal, omit } from "solid-js";

import {
  FRAME_KEYS,
  FormField,
  Input,
  InputGroup,
  type TextFieldProps,
} from "./field.tsx";
import { useWords } from "./words.tsx";

export type PasswordFieldProps = Omit<TextFieldProps, "type">;

export function PasswordField(props: PasswordFieldProps) {
  const words = useWords();
  const rest = omit(props, ...FRAME_KEYS);
  const [isVisible, setVisible] = createSignal(false);
  const [toggle, setToggle] = createSignal<HTMLButtonElement>();

  // Hidden before the browser reads the form, so it can offer to save the
  // password and does not keep it among the texts typed before.
  createEffect(toggle, (el) =>
    el ? onForm(el, ["submit", "reset"], () => setVisible(false)) : undefined,
  );

  return (
    <FormField {...props}>
      <InputGroup>
        <Input
          autocomplete="current-password"
          autocapitalize="off"
          autocorrect="off"
          spellcheck="false"
          {...rest}
          type={isVisible() ? "text" : "password"}
        />
        {/* The press must not take the focus from the password. */}
        <button
          data-slot="password-input-toggle"
          type="button"
          aria-label={words.showPassword}
          aria-pressed={isVisible() ? "true" : "false"}
          disabled={props.disabled}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => setVisible((visible) => !visible)}
          ref={setToggle}
        />
      </InputGroup>
    </FormField>
  );
}
