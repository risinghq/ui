// Written by scripts/svelte-from-solid.ts from packages/solid/src/screens.tsx. Change that file and run `bun run svelte`.
import type { Snippet } from "svelte";

export type ScreensItem = { value: string; content: Snippet };

export type ScreensProps = {
  /** The one that is shown. */
  value: string;
  /** In the order of the menu that leads to them: a later one comes from the
   * right. */
  screens: ScreensItem[];
  class?: string;
  style?: string;
};
