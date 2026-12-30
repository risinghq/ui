// Written by scripts/svelte-from-solid.ts from packages/solid/src/card-fan.tsx. Change that file and run `bun run svelte`.
import type { Snippet } from "svelte";

export type FanCard = {
  /** Names the card, and shows above it while it is lifted. */
  label: string;
  /** Fills the card. An image is cropped to it. */
  content: Snippet;
  /** Where the card leads. Without it the card is a button. */
  href?: string;
};

export type CardFanProps = {
  /** Names the deck, and shows under it. */
  label: string;
  /** From the front of the deck to the back. */
  cards: FanCard[];
  /** Runs when a card is chosen, before its link is followed. */
  onSelect?: (card: FanCard) => void;
  class?: string;
};
