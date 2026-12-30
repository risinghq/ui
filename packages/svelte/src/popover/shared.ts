import type { HTMLAttributes } from "svelte/elements";

// Written by scripts/svelte-from-solid.ts from packages/solid/src/popover.tsx. Change that file and run `bun run svelte`.
import type { Without, Content } from "../content.ts";

export type PopoverProps = Without<
  HTMLAttributes<HTMLDivElement>,
  "ref" | "style" | "title"
> & {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The trigger button's label. */
  trigger: Content;
  /** Names the trigger and the panel, when the trigger shows only an icon. */
  label?: string;
  /** The trigger button's variant; secondary is the outlined default, and bare
   * leaves the look to the part around it. */
  variant?: "primary" | "secondary" | "ghost" | "danger" | "bare";
  /** Keeps the trigger from opening it. */
  disabled?: boolean;
  title?: Content;
  description?: Content;
  children?: Content;
  /** Buttons along the bottom. */
  actions?: Content;
  side?: "top" | "right" | "bottom" | "left";
  /** Lines the panel up with an edge of its trigger, below it. */
  align?: "start" | "end";
  style?: string;
};
