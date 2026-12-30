import type { MenuEntry } from "@risinghq/ui/menu";
import type { HTMLButtonAttributes } from "svelte/elements";

// Written by scripts/svelte-from-solid.ts from packages/solid/src/menu.tsx. Change that file and run `bun run svelte`.
import type { Content, Without } from "../content.ts";

export type OwnProps = {
  /** The trigger button's label. An icon alone needs an `aria-label` too. */
  label: Content;
  /** Strings, items, groups (`{ type: "group", label, items }`) and separators (`{ type: "separator" }`). */
  items: readonly MenuEntry[];
  /** Receives the value of the item picked. */
  onAction?: (value: string) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The trigger button's look; `bare` leaves it to the page. */
  variant?: "primary" | "secondary" | "ghost" | "bare";
  style?: string;
};

/** Other attributes go to the trigger button. */
export type MenuProps = OwnProps &
  Without<
    HTMLButtonAttributes,
    keyof OwnProps | "id" | "ref" | "type" | "children"
  >;
