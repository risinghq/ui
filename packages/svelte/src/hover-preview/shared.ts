// Written by scripts/svelte-from-solid.ts from packages/solid/src/hover-preview.tsx. Change that file and run `bun run svelte`.
import type { Snippet } from "svelte";

export type HoverPreviewItem = {
  value: string;
  label: string;
  /** Draws what the card shows: an <img>, which fills it, or anything else. */
  preview: Snippet;
  /** Makes the item a link. */
  href?: string;
};

export type HoverPreviewProps = {
  /** Names the group, such as "Styles". */
  label: string;
  items: HoverPreviewItem[];
  /** Runs with the value of the item that was pressed. */
  onSelect?: (value: string) => void;
  class?: string;
};
