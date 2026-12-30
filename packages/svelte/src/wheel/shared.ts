// Written by scripts/svelte-from-solid.ts from packages/solid/src/wheel.tsx. Change that file and run `bun run svelte`.
import type { Snippet } from "svelte";

export type WheelOption = {
  value: string;
  /** Names the item for a screen reader. */
  label: string;
  /** Draws it, at the size it has in the middle. */
  content: Snippet;
};

export type WheelProps = {
  /** Names what is picked, such as "Reaction". */
  label: string;
  options: WheelOption[];
  value?: string;
  /** The choice at the start. Defaults to the first option's. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** The last item is followed by the first. */
  loop?: boolean;
  class?: string;
  style?: string;
};
