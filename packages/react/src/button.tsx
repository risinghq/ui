// A styled @ui-sdk button, painted by the theme's components.css.

import "@risinghq/ui/theme/components.css";
import {
  Button as Base,
  type ButtonProps as BaseProps,
} from "@ui-sdk/react/button";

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
