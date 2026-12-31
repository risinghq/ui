// A labelled password input with a button that shows what was typed.

import { onForm } from "@risinghq/ui/held";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/input.css";
import "@risinghq/ui/theme/password-field.css";
import { useEffect, useReducer, useRef } from "react";

import { FormField, Input, InputGroup, type TextFieldProps } from "./field.tsx";
import { replace } from "./own.ts";
import { useWords } from "./words.tsx";

export type PasswordFieldProps = Omit<TextFieldProps, "type">;

export function PasswordField({
  label,
  description,
  error,
  messages,
  name,
  disabled,
  className,
  ...input
}: PasswordFieldProps) {
  const words = useWords();
  const [isVisible, setVisible] = useReducer(replace<boolean>, false);
  const toggle = useRef<HTMLButtonElement>(null);

  // Hidden before the browser reads the form, so it can offer to save the
  // password and does not keep it among the texts typed before.
  useEffect(
    () => onForm(toggle.current!, ["submit", "reset"], () => setVisible(false)),
    [],
  );

  return (
    <FormField
      {...{ label, description, error, messages, name, disabled, className }}
      id={input.id}
    >
      <InputGroup>
        <Input
          autoComplete="current-password"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          {...input}
          type={isVisible ? "text" : "password"}
        />
        {/* The press must not take the focus from the password. */}
        <button
          data-slot="password-input-toggle"
          type="button"
          aria-label={words.showPassword}
          aria-pressed={isVisible}
          disabled={disabled}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => setVisible(!isVisible)}
          ref={toggle}
        />
      </InputGroup>
    </FormField>
  );
}
