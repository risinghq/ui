// Native buttons and a link that looks like one, painted by the theme's
// sheets.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import { pressable, restingAttributes, type Resting } from "@risinghq/ui/press";
import {
  h,
  onScopeDispose,
  shallowRef,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
} from "vue";

import { component, stateful } from "./component.ts";
import { useWords } from "./words.ts";

type Look = {
  /** secondary is the outlined default. */
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
};

type Press = (event: MouseEvent) => unknown;

type BaseProps = Omit<ButtonHTMLAttributes, "onClick" | "disabled"> &
  Resting & {
    /** The button is pending until a promise this returns settles. */
    onClick?: Press | Press[];
    /** What a screen reader hears when the work takes longer than a second. */
    pendingLabel?: string;
  };

export type ButtonProps = BaseProps & Look;
export type TextButtonProps = BaseProps;

const look = ({ variant, size }: Look) => ({
  "data-variant": variant === "secondary" ? undefined : variant,
  "data-size": size === "md" ? undefined : size,
});

/* @__NO_SIDE_EFFECTS__ */
const button = <P extends BaseProps>(
  name: string,
  fixed?: Record<string, string>,
) =>
  stateful<P>(
    name,
    (props, { slots }) => {
      const words = useWords();
      const isWorking = shallowRef(false);
      const { press, stop } = pressable((is) => (isWorking.value = is));
      onScopeDispose(stop);

      // Vue hands a failure of what this returns to the handler of the app.
      function onPress(event: MouseEvent) {
        const { onClick, disabled, pending, pendingLabel } = props();
        return press(event, {
          disabled,
          pending,
          pendingLabel: pendingLabel ?? words.loading,
          run: () => [onClick ?? []].flat().map((run) => run(event)),
        });
      }

      return () => {
        const {
          variant,
          size,
          disabled,
          focusableWhenDisabled,
          pending,
          pendingLabel: _,
          ...rest
        } = props() as ButtonProps;

        return h(
          "button",
          {
            type: "button",
            ...rest,
            ...restingAttributes(
              { disabled, focusableWhenDisabled, pending },
              isWorking.value,
            ),
            "data-slot": "button",
            ...look({ variant, size }),
            ...fixed,
            onClick: onPress,
          },
          slots.default?.({ pending: pending || isWorking.value }),
        );
      };
    },
    ["disabled", "focusableWhenDisabled", "pending"],
  );

/**
 * Return a Promise from `onClick` and the button stays pending until it
 * settles, so a form cannot submit twice. The default slot is given `pending`.
 */
export const Button = button<ButtonProps>("Button");

/**
 * A button that looks like a link in the text around it, for an action such
 * as "Resend the code". A place to go is an `<a>`.
 */
export const TextButton = button<TextButtonProps>("TextButton", {
  "data-bare": "",
  "data-variant": "text",
});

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
