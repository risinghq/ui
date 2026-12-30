// Written by scripts/svelte-from-solid.ts from packages/solid/src/bubble-select.tsx. Change that file and run `bun run svelte`.
import type { Snippet } from "svelte";

export type BubbleOption = {
  value: string;
  label: string;
  /** Draws an <svg>. It is shown on the button and on the choice. */
  icon?: Snippet;
};

export type BubbleSelectProps = {
  /** Names what is picked, such as "Who can see this". */
  label: string;
  /** Two to four, which fit side by side. */
  options: BubbleOption[];
  value?: string;
  /** The choice at the start. Defaults to the first option's. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  class?: string;
};
