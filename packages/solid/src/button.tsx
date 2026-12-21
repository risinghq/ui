// A styled @ui-sdk button, painted by the theme's components.css.

import "@risinghq/ui/theme/components.css";
import type { JSX } from "@solidjs/web";
import {
  Button as Base,
  type ButtonProps as BaseProps,
} from "@ui-sdk/solid/button";
import { omit } from "solid-js";

export type ButtonProps = BaseProps & {
  /** secondary is the outlined default. */
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
};

/**
 * Return a Promise from `onClick` and the button stays pending until it
 * settles, so a form cannot submit twice.
 */
export function Button(props: ButtonProps) {
  const rest = omit(props, "variant", "size");
  return (
    <Base
      {...rest}
      data-variant={props.variant === "secondary" ? undefined : props.variant}
      data-size={props.size === "md" ? undefined : props.size}
    />
  );
}

export type TextButtonProps = BaseProps;

/**
 * A button that looks like a link in the text around it, for an action such
 * as "Resend the code". A place to go is an `<a>`.
 */
export function TextButton(props: TextButtonProps) {
  return <Base {...props} data-bare="" data-variant="text" />;
}

export type LinkButtonProps = JSX.AnchorHTMLAttributes<HTMLAnchorElement> &
  Pick<ButtonProps, "variant" | "size">;

/** A link that looks like a button. With no `href` it reads as disabled. */
export function LinkButton(props: LinkButtonProps) {
  const rest = omit(props, "variant", "size");
  return (
    <a
      role={props.href === undefined ? "link" : undefined}
      aria-disabled={props.href === undefined ? "true" : undefined}
      {...rest}
      data-slot="button"
      data-variant={props.variant === "secondary" ? undefined : props.variant}
      data-size={props.size === "md" ? undefined : props.size}
    />
  );
}
