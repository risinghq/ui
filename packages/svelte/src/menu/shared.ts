import { Menu as Base, type MenuData } from "@ui-sdk/svelte/menu";
import type { ComponentProps } from "svelte";

// Written by scripts/svelte-from-solid.ts from packages/solid/src/menu.tsx. Change that file and run `bun run svelte`.
import type { Without, Content } from "../content.ts";

export type MenuProps = Without<
  ComponentProps<typeof Base>,
  "children" | "items"
> & {
  /** The trigger button's label. */
  label: Content;
  /**
   * Items, strings, separators, groups, checkbox items, radio groups and
   * submenus. `onAction` receives a chosen item's value.
   */
  items: MenuData;
  variant?: "primary" | "secondary" | "ghost";
};
