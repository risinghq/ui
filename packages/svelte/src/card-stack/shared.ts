import type { Throw } from "@risinghq/ui/card-stack";
// Written by scripts/svelte-from-solid.ts from packages/solid/src/card-stack.tsx. Change that file and run `bun run svelte`.
import type { Snippet } from "svelte";

export type StackCard = {
  value: string;
  content: Snippet;
};

export type CardStackProps = {
  /** Names the pile, such as "Notices". */
  label: string;
  cards: StackCard[];
  /** The card on top. */
  value?: string;
  /** The card on top at the start. Defaults to the first. */
  defaultValue?: string;
  /** Tells the card that is on top now. */
  onValueChange?: (value: string) => void;
  /** Tells the card that was thrown, and which way. */
  onThrow?: (value: string, direction: Throw) => void;
  class?: string;
  style?: string;
};
