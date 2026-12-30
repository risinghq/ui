import { board, type BoardCard, type BoardOptions } from "@risinghq/ui/board";
// Written by scripts/svelte-from-solid.ts from packages/solid/src/board.tsx. Change that file and run `bun run svelte`.
import { createParts } from "@ui-sdk/svelte/primitive";
import type { Snippet } from "svelte";
import type { SvelteHTMLElements } from "svelte/elements";

import type { Without } from "../content.ts";

export const parts = createParts(board, {
  root: "div",
  column: "div",
  card: "div",
  grip: "span",
  instructions: "span",
});

export type Own<Card extends BoardCard> = BoardOptions<Card> & {
  /** Names the board for a screen reader. */
  label: string;
  /** Draws the inside of a card. Its label by default. */
  children?: Snippet<[card: Card]>;
};

export type BoardProps<Card extends BoardCard = BoardCard> = Own<Card> &
  Without<SvelteHTMLElements["div"], keyof Own<Card>>;
