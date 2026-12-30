// Written by scripts/vue-from-solid.ts from packages/solid/src/password-field.tsx.
// Change that file and run `bun run vue`.

// A labelled password input with a button that shows what was typed.

import { onForm } from "@risinghq/ui/held";

import {
  FRAME_KEYS,
  FormField,
  Input,
  InputGroup,
  type TextFieldProps,
} from "./field.ts";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/input.css";
import "@risinghq/ui/theme/password-field.css";

import {
  createEffect,
  createSignal,
  elementRef,
  h,
  omit,
  part,
} from "./part.ts";
import { useWords } from "./words.ts";

export type PasswordFieldProps = Omit<TextFieldProps, "type">;

export const PasswordField = part<PasswordFieldProps>(
  "PasswordField",
  {
    props: ["label", "description", "error", "messages", "name", "disabled"],
    booleans: [],
  },
  (props, { slots }) => {
    const words = useWords();
    const rest = () => omit(props, ...FRAME_KEYS);
    const [isVisible, setVisible] = createSignal(false);
    const [toggle, setToggle] = createSignal<HTMLButtonElement>();

    // Hidden before the browser reads the form, so it can offer to save the
    // password and does not keep it among the texts typed before.
    createEffect(toggle, (el) =>
      el ? onForm(el, ["submit", "reset"], () => setVisible(false)) : undefined,
    );

    return () =>
      h(FormField, { ...omit(props) }, () => [
        h(InputGroup, null, () => [
          h(
            Input,
            {
              autocomplete: "current-password",
              autocapitalize: "off",
              autocorrect: "off",
              spellcheck: "false",
              ...rest(),
              type: isVisible() ? "text" : "password",
            },
            () => [slots.default?.()],
          ),
          h("button", {
            "data-slot": "password-input-toggle",
            type: "button",
            "aria-label": words.showPassword,
            "aria-pressed": isVisible() ? "true" : "false",
            disabled: props.disabled,
            onMousedown: (event) => event.preventDefault(),
            onClick: () => setVisible((visible) => !visible),
            ref: elementRef(setToggle),
          }),
        ]),
      ]);
  },
);
