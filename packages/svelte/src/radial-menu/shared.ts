// Written by scripts/svelte-from-solid.ts from packages/solid/src/radial-menu.tsx. Change that file and run `bun run svelte`.
import type { Content } from "../content.ts";

export type RadialMenuItem = {
  value: string;
  /** Names the action to a screen reader. */
  label: string;
  /** An <svg>. */
  icon: Content;
  /** Any CSS colour, behind the icon. */
  color?: string;
};

export type RadialMenuProps = {
  /** Names the button, such as "Create". */
  label: string;
  /** Clockwise, from the top. */
  items: RadialMenuItem[];
  onSelect: (value: string) => void;
  /** What the button shows. Defaults to a plus, which turns into a cross. */
  icon?: Content;
  disabled?: boolean;
  class?: string;
};
