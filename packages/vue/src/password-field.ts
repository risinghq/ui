// A labelled password input with a show and hide toggle, painted by the theme's
// sheets. sdk.css draws the toggle's eye icon.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/input.css";
import "@risinghq/ui/theme/password-field.css";
import { h, onBeforeUnmount, onMounted, shallowRef, useId } from "vue";

import { component, stateful } from "./component.ts";
import {
  FormField,
  Input,
  splitFrame,
  useControl,
  type FrameProps,
  type InputProps,
} from "./field.ts";
import { VALUE_PROPS } from "./state.ts";
import { useWords } from "./words.ts";

const PasswordInput = stateful<InputProps>(
  "PasswordInput",
  (props) => {
    const words = useWords();
    const control = useControl();
    const ownId = useId();
    const isVisible = shallowRef(false);
    const hide = () => {
      isVisible.value = false;
    };

    // Hidden before the browser reads the form, so it can offer to save the
    // password and does not keep it among the texts typed before.
    const toggle = shallowRef<HTMLButtonElement>();
    let form: HTMLFormElement | null = null;

    onMounted(() => {
      form = toggle.value?.form ?? null;
      form?.addEventListener("submit", hide);
      form?.addEventListener("reset", hide);
    });
    onBeforeUnmount(() => {
      form?.removeEventListener("submit", hide);
      form?.removeEventListener("reset", hide);
    });

    return () => {
      const own = props();
      const { id = ownId, disabled } = control(own);
      return h("div", { "data-slot": "password-input" }, [
        h(Input, {
          autocomplete: "current-password",
          autocapitalize: "off",
          autocorrect: "off",
          spellcheck: false,
          ...own,
          id,
          "data-slot": "password-input-control",
          type: isVisible.value ? "text" : "password",
        }),
        h("button", {
          "data-slot": "password-input-toggle",
          ref: toggle,
          type: "button",
          "aria-label": words.showPassword,
          "aria-pressed": isVisible.value,
          "aria-controls": id,
          "data-visible": isVisible.value ? "" : undefined,
          disabled,
          // The press must not take the focus from the password.
          onMousedown: (event: MouseEvent) => event.preventDefault(),
          onClick: () => {
            isVisible.value = !isVisible.value;
          },
        }),
      ]);
    };
  },
  ["disabled", "required", "readonly"],
  VALUE_PROPS,
);

export type PasswordFieldProps = FrameProps &
  Omit<InputProps, "name" | "disabled" | "class" | "type">;

export const PasswordField = component<PasswordFieldProps>(
  (props) => {
    const { frame, control } = splitFrame(props);
    return h(FormField, { ...frame, id: props.id }, () =>
      h(PasswordInput, control as never),
    );
  },
  ["disabled"],
);
