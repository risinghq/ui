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
  /** The trigger button's variant; secondary is the outlined default. */
  variant?: "primary" | "secondary" | "ghost" | "danger";
  title?: Content;
  description?: Content;
  children?: Content;
  /** Buttons along the bottom. */
  actions?: Content;
  side?: "top" | "right" | "bottom" | "left";
  style?: string;
};
