import type { HTMLButtonAttributes } from "svelte/elements";

// Written by scripts/svelte-from-solid.ts from packages/solid/src/tooltip.tsx. Change that file and run `bun run svelte`.
import type { Without, Content } from "../content.ts";

export type TooltipProps = Without<
  HTMLButtonAttributes,
  "content" | "ref" | "style"
> & {
  /** The text shown on hover and focus. */
  content: Content;
  /** The trigger button's label. */
  children: Content;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  side?: "top" | "right" | "bottom" | "left";
  /** Ms the pointer rests on the trigger first. */
  delay?: number;
  /** Ms it may be off both before the label goes. */
  closeDelay?: number;
  style?: string;
};
