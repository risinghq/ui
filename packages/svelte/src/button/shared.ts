import type { Resting } from "@risinghq/ui/press";
import type {
  HTMLButtonAttributes,
  HTMLAnchorAttributes,
} from "svelte/elements";

// Written by scripts/svelte-from-solid.ts from packages/solid/src/button.tsx. Change that file and run `bun run svelte`.
import type { Without } from "../content.ts";

export type Look = {
  /** secondary is the outlined default. */
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
};

export type BaseProps = Without<HTMLButtonAttributes, "disabled"> &
  Resting & {
    /** What a screen reader hears when the work takes longer than a second. */
    pendingLabel?: string;
  };

export type ButtonProps = BaseProps & Look;
export type TextButtonProps = BaseProps;

export type LinkButtonProps = HTMLAnchorAttributes & Look;
