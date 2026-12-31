// Native buttons and a link that looks like one, painted by the theme's
// sheets.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import {
  handle,
  pressable,
  restingAttributes,
  type Resting,
} from "@risinghq/ui/press";
import type { JSX } from "@solidjs/web";
import { createSignal, omit, onCleanup } from "solid-js";

import { useWords } from "./words.tsx";

type Look = {
  /** secondary is the outlined default. */
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
};

type BaseProps = Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, "disabled"> &
  Resting & {
    /** What a screen reader hears when the work takes longer than a second. */
    pendingLabel?: string;
  };

export type ButtonProps = BaseProps & Look;
export type TextButtonProps = BaseProps;

/**
 * Return a Promise from `onClick` and the button stays pending until it
 * settles, so a form cannot submit twice.
 */
export function Button(props: ButtonProps) {
  const rest = omit(
    props,
    "variant",
    "size",
    "disabled",
    "focusableWhenDisabled",
    "pending",
    "pendingLabel",
    "onClick",
  );
  const words = useWords();
  const [pending, setPending] = createSignal(false);
  const { press, stop } = pressable(setPending);
  onCleanup(stop);

  return (
    <button
      type="button"
      data-variant={props.variant === "secondary" ? undefined : props.variant}
      data-size={props.size === "md" ? undefined : props.size}
      {...rest}
      {...restingAttributes(props, pending())}
      data-slot="button"
      onClick={(event) =>
        press(event, {
          disabled: props.disabled,
          pending: props.pending,
          pendingLabel: props.pendingLabel ?? words.loading,
          run: () => [handle(props.onClick, event)],
        })
      }
    />
  );
}

/**
 * A button that looks like a link in the text around it, for an action such
 * as "Resend the code". A place to go is an `<a>`.
 */
export function TextButton(props: TextButtonProps) {
  return <Button {...props} data-bare="" data-variant="text" />;
}

export type LinkButtonProps = JSX.AnchorHTMLAttributes<HTMLAnchorElement> &
  Look;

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
