// Written by scripts/svelte-from-solid.ts from packages/solid/src/chip-picker.tsx. Change that file and run `bun run svelte`.
import type { Snippet } from "svelte";

export type ChipPickerOption = {
  value: string;
  label: string;
  /** Draws the chip in place of the label, which still names it. */
  content?: Snippet;
};

export type ChipPickerProps = {
  /** Names what is picked, such as "Day". */
  label: string;
  options: ChipPickerOption[];
  /** Makes the chips one width, and as wide as the row together. */
  fill?: boolean;
  value?: string;
  /** The choice at the start. Defaults to none. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  class?: string;
  style?: string;
};
