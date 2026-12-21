import { type TransferMessage, transferMessage } from "@ui-sdk/core";

export type BoardLabels = {
  /** What a screen reader hears after a card. */
  instructions: string;
  /** Added to the instructions when a card opens. */
  open: string;
  /** The cards in a column, and the most it takes. */
  count: (cards: number, limit?: number) => string;
  /** What a screen reader hears for each step of a move. */
  message: (message: TransferMessage) => string;
};

export const LABELS: BoardLabels = {
  instructions:
    "Space picks a card up. Arrow keys move it, Space drops it and Escape puts it back.",
  open: "Enter opens the card.",
  count: (cards, limit) =>
    limit === undefined ? `${cards} cards` : `${cards} of ${limit} cards`,
  message: transferMessage,
};
