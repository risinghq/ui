import { Button as Base } from "@ui-sdk/svelte/button";
// Written by scripts/svelte-from-solid.ts from packages/solid/src/button.tsx. Change that file and run `bun run svelte`.
import type { ComponentProps } from "svelte";
import type { HTMLAnchorAttributes } from "svelte/elements";

export type ButtonProps = ComponentProps<typeof Base> & {
  /** secondary is the outlined default. */
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
};

export type TextButtonProps = ComponentProps<typeof Base>;

export type LinkButtonProps = HTMLAnchorAttributes &
  Pick<ButtonProps, "variant" | "size">;
