// A styled @ui-sdk button, painted by the theme's components.css.

import "@risinghq/ui/theme/components.css";
import { Button as Base } from "@ui-sdk/vue/button";
import { h, type AnchorHTMLAttributes } from "vue";

import { component, type PropsOf } from "./component.ts";

type BaseProps = PropsOf<typeof Base>;

type Look = {
  /** secondary is the outlined default. */
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
};

export type ButtonProps = BaseProps & Look;

const look = ({ variant, size }: Look) => ({
  "data-variant": variant === "secondary" ? undefined : variant,
  "data-size": size === "md" ? undefined : size,
});

const booleans = ["disabled", "focusableWhenDisabled"];

/**
 * Return a Promise from `onClick` and the button stays pending until it
 * settles, so a form cannot submit twice.
 */
export const Button = component<ButtonProps>(
  ({ variant, size, ...rest }, { slots }) =>
    h(Base, { ...rest, ...look({ variant, size }) }, slots),
  booleans,
);

export type TextButtonProps = BaseProps;

/**
 * A button that looks like a link in the text around it, for an action such
 * as "Resend the code". A place to go is an `<a>`.
 */
export const TextButton = component<TextButtonProps>(
  (props, { slots }) =>
    h(Base, { ...props, "data-bare": "", "data-variant": "text" }, slots),
  booleans,
);

export type LinkButtonProps = AnchorHTMLAttributes & Look;

/** A link that looks like a button. With no `href` it reads as disabled. */
export const LinkButton = component<LinkButtonProps>(
  ({ variant, size, ...rest }, { slots }) =>
    h(
      "a",
      {
        role: rest.href === undefined ? "link" : undefined,
        "aria-disabled": rest.href === undefined ? "true" : undefined,
        ...rest,
        "data-slot": "button",
        ...look({ variant, size }),
      },
      slots.default?.(),
    ),
);
