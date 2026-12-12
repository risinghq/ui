// A styled @ui-sdk button, painted by the theme's components.css.

import "@risinghq/ui/theme/components.css";
import { Button as Base } from "@ui-sdk/vue/button";
import { h } from "vue";

import { component, type PropsOf } from "./component.ts";

export type ButtonProps = PropsOf<typeof Base> & {
  /** secondary is the outlined default. */
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
};

/**
 * Return a Promise from `onClick` and the button stays pending until it
 * settles, so a form cannot submit twice.
 */
export const Button = component<ButtonProps>(
  ({ variant, size, ...rest }, { slots }) =>
    h(
      Base,
      {
        ...rest,
        "data-variant": variant === "secondary" ? undefined : variant,
        "data-size": size === "md" ? undefined : size,
      },
      slots,
    ),
  ["disabled", "focusableWhenDisabled"],
);
