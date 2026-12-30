// Native buttons and a link that looks like one, painted by the theme's
// sheets.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import { announce } from "@risinghq/ui/announce";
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

type BaseProps = Omit<ButtonHTMLAttributes, "onClick" | "disabled"> & {
  /** The button is pending until a promise this returns settles. */
  onClick?: Press | Press[];
  disabled?: boolean;
  /** Keeps a disabled button in the tab order, for one whose reason a tooltip
   * gives. */
  focusableWhenDisabled?: boolean;
  /** What a screen reader hears when the work takes longer than a second. */
  pendingLabel?: string;
};

export type ButtonProps = BaseProps & Look;
export type TextButtonProps = BaseProps;

/** Work that ends sooner is not worth a word. */
const ANNOUNCE_AFTER = 1000;

const look = ({ variant, size }: Look) => ({
  "data-variant": variant === "secondary" ? undefined : variant,
  "data-size": size === "md" ? undefined : size,
});

const isPromise = (value: unknown): value is Promise<unknown> =>
  typeof (value as Promise<unknown> | undefined)?.then === "function";

function usePending(label: () => string) {
  const pending = shallowRef(false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  onScopeDispose(() => clearTimeout(timer));

  async function track(work: Promise<unknown>[]) {
    pending.value = true;
    timer = setTimeout(() => announce(label()), ANNOUNCE_AFTER);
    await Promise.allSettled(work);
    clearTimeout(timer);
    pending.value = false;
  }

  return { pending, track };
}

/** The native `disabled` drops the focus, so a button that works or that asks
 * to stay focusable only says it rests. */
function restingAttributes(
  disabled: boolean | undefined,
  focusable: boolean | undefined,
  pending: boolean,
) {
  const isNative = disabled && !focusable;
  return {
    disabled: isNative ? true : undefined,
    "aria-disabled": !isNative && (disabled || pending) ? "true" : undefined,
    "aria-busy": pending ? "true" : undefined,
    "data-disabled": disabled ? "" : undefined,
    "data-pending": pending ? "" : undefined,
  };
}

/* @__NO_SIDE_EFFECTS__ */
const pressable = <P extends BaseProps>(
  name: string,
  fixed?: Record<string, string>,
) =>
  stateful<P>(
    name,
    (props, { slots }) => {
      const words = useWords();
      const { pending, track } = usePending(
        () => props().pendingLabel ?? words.loading,
      );

      function press(event: MouseEvent) {
        const { onClick, disabled } = props();
        if (disabled || pending.value) {
          // Or a submit button would send its form.
          event.preventDefault();
          event.stopImmediatePropagation();
          return;
        }

        const work = [onClick ?? []]
          .flat()
          .map((run) => run(event))
          .filter(isPromise);
        if (!work.length) return;

        void track(work);
        // Vue hands a failure to the app's error handler.
        return Promise.all(work);
      }

      return () => {
        const {
          variant,
          size,
          disabled,
          focusableWhenDisabled,
          pendingLabel: _,
          ...rest
        } = props() as ButtonProps;

        return h(
          "button",
          {
            type: "button",
            ...rest,
            ...restingAttributes(
              disabled,
              focusableWhenDisabled,
              pending.value,
            ),
            "data-slot": "button",
            ...look({ variant, size }),
            ...fixed,
            onClick: press,
          },
          slots.default?.({ pending: pending.value }),
        );
      };
    },
    ["disabled", "focusableWhenDisabled"],
  );

/**
 * Return a Promise from `onClick` and the button stays pending until it
 * settles, so a form cannot submit twice. The default slot is given `pending`.
 */
export const Button = pressable<ButtonProps>("Button");

/**
 * A button that looks like a link in the text around it, for an action such
 * as "Resend the code". A place to go is an `<a>`.
 */
export const TextButton = pressable<TextButtonProps>("TextButton", {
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
