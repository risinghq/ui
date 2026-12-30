// Written by scripts/svelte-from-solid.ts from packages/solid/src/orbit-picker.tsx. Change that file and run `bun run svelte`.
import type { Snippet } from "svelte";

export type OrbitPickerOption = {
  value: string;
  /** Names the item for a screen reader. */
  label: string;
  /** Draws it. An <img> fills the item. */
  content: Snippet;
};

export type OrbitPickerProps = {
  /** Names what is picked, such as "Friend". */
  label: string;
  /** Best an odd number: one in the middle, and large and small in turn. */
  options: OrbitPickerOption[];
  value?: string;
  /** The choice at the start. Defaults to the first option's. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  class?: string;
  style?: string;
};
