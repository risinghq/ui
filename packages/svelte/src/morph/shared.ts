// Written by scripts/svelte-from-solid.ts from packages/solid/src/morph.tsx. Change that file and run `bun run svelte`.
import type { Snippet } from "svelte";

export type MorphProps = {
  /** The name of the view to show. */
  view: string;
  /**
   * Draws each view, by name. All of them stay on the page, and the hidden
   * ones are inert. Give each at least one element: bare text does not fade.
   */
  views: Record<string, Snippet>;
  /** Both views travel along with the element they share, as in a menu. */
  carry?: boolean;
  class?: string;
  /** The look of the box: its radius and ground may change with the view. */
  style?: string;
};
