// Written by scripts/svelte-from-solid.ts from packages/solid/src/tab-bar.tsx. Change that file and run `bun run svelte`.
import type { Snippet } from "svelte";

export type TabBarItem = {
  value: string;
  label: string;
  /** Draws an <svg>. */
  icon: Snippet;
  /** Makes it a link, for an app whose places have an address. */
  href?: string;
};

export type TabBarProps = {
  /** Names the menu, such as "Main". */
  label: string;
  items: TabBarItem[];
  /** The open place. None is marked when it is not in the menu. */
  value?: string;
  onValueChange?: (value: string) => void;
  class?: string;
  style?: string;
};
