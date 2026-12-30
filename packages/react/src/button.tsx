// A styled @ui-sdk button, painted by the theme's sheets.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import {
  Button as Base,
  type ButtonProps as BaseProps,
} from "@ui-sdk/react/button";
import type { ComponentProps } from "react";

export type ButtonProps = BaseProps & {
  /** secondary is the outlined default. */
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
};

/**
 * Return a Promise from `onClick` and the button stays pending until it
 * settles, so a form cannot submit twice.
 */
export function Button({ variant, size, ...rest }: ButtonProps) {
  return (
    <Base
      {...rest}
      data-variant={variant === "secondary" ? undefined : variant}
      data-size={size === "md" ? undefined : size}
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

export type LinkButtonProps = ComponentProps<"a"> &
  Pick<ButtonProps, "variant" | "size">;

/** A link that looks like a button. With no `href` it reads as disabled. */
export function LinkButton({ variant, size, ...rest }: LinkButtonProps) {
  return (
    <a
      role={rest.href === undefined ? "link" : undefined}
      aria-disabled={rest.href === undefined ? true : undefined}
      {...rest}
      data-slot="button"
      data-variant={variant === "secondary" ? undefined : variant}
      data-size={size === "md" ? undefined : size}
    />
  );
}
