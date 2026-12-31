// Native buttons and a link that looks like one, painted by the theme's
// sheets.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import { pressable, restingAttributes, type Resting } from "@risinghq/ui/press";
import {
  useEffect,
  useReducer,
  type ComponentProps,
  type MouseEvent,
} from "react";

import { replace, useFirst } from "./own.ts";
import { useWords } from "./words.tsx";

type Look = {
  /** secondary is the outlined default. */
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
};

type BaseProps = Omit<ComponentProps<"button">, "onClick" | "disabled"> &
  Resting & {
    /** The button is pending until a promise this returns settles. */
    onClick?: (event: MouseEvent<HTMLButtonElement>) => unknown;
    /** What a screen reader hears when the work takes longer than a second. */
    pendingLabel?: string;
  };

export type ButtonProps = BaseProps & Look;
export type TextButtonProps = BaseProps;

/**
 * Return a Promise from `onClick` and the button stays pending until it
 * settles, so a form cannot submit twice.
 */
export function Button({
  variant,
  size,
  disabled,
  focusableWhenDisabled,
  pending,
  pendingLabel,
  onClick,
  ...rest
}: ButtonProps) {
  const words = useWords();
  const [isWorking, setWorking] = useReducer(replace<boolean>, false);
  const { press, stop } = useFirst(() => pressable(setWorking));
  useEffect(() => stop, [stop]);

  function onPress(event: MouseEvent<HTMLButtonElement>) {
    void press(event.nativeEvent, {
      disabled,
      pending,
      pendingLabel: pendingLabel ?? words.loading,
      run: () => [onClick?.(event)],
    });
    // React's own event goes on when the browser's is stopped.
    if (event.nativeEvent.cancelBubble) event.stopPropagation();
  }

  return (
    <button
      type="button"
      data-variant={variant === "secondary" ? undefined : variant}
      data-size={size === "md" ? undefined : size}
      {...rest}
      {...restingAttributes(
        { disabled, focusableWhenDisabled, pending },
        isWorking,
      )}
      data-slot="button"
      onClick={onPress}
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

export type LinkButtonProps = ComponentProps<"a"> & Look;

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
