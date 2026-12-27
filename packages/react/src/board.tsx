// Cards in columns, moved by dragging or with the keyboard.

import {
  board,
  type BoardCard,
  type BoardOptions,
  type BoardView,
} from "@risinghq/ui/board";

import "@risinghq/ui/theme/components.css";
import "@risinghq/ui/theme/board.css";
import { createParts } from "@ui-sdk/react/primitive";
import type { ComponentProps, ReactNode } from "react";

import { Grip } from "./icons.tsx";

export type {
  BoardCard,
  BoardChange,
  BoardColumn,
  BoardLabels,
  BoardValue,
} from "@risinghq/ui/board";

const parts = createParts(board, {
  root: "div",
  column: "div",
  card: "div",
  grip: "span",
  instructions: "span",
});

type Own<Card extends BoardCard> = BoardOptions<Card> & {
  /** Names the board for a screen reader. */
  label: string;
  /** Draws the inside of a card. Its label by default. */
  children?: (card: Card) => ReactNode;
};

export type BoardProps<Card extends BoardCard = BoardCard> = Own<Card> &
  Omit<ComponentProps<"div">, keyof Own<Card>>;

export function Board<Card extends BoardCard>({
  label,
  children,
  ...rest
}: BoardProps<Card>) {
  return (
    <parts.Root
      aria-label={label}
      opens={Boolean(rest.onCardOpen)}
      {...(rest as BoardOptions)}
    >
      {({ view, labels, opens }) => (
        <>
          {(view as BoardView<Card>[]).map(({ column, cards }) => (
            <div key={column.value} data-slot="board-lane">
              <div data-slot="board-header">
                <span>{column.label}</span>
                <span
                  data-slot="board-count"
                  role="img"
                  aria-label={labels.count(cards.length, column.limit)}
                >
                  {cards.length}
                  {column.limit !== undefined && ` / ${column.limit}`}
                </span>
              </div>
              <parts.Column value={column.value} aria-label={column.label}>
                {cards.map((card) => (
                  <parts.Card key={card.value} value={card.value}>
                    <div data-slot="board-body">
                      {children ? children(card) : card.label}
                    </div>
                    <parts.Grip>
                      <Grip />
                    </parts.Grip>
                  </parts.Card>
                ))}
              </parts.Column>
            </div>
          ))}
          <parts.Instructions>
            {labels.instructions}
            {opens && ` ${labels.open}`}
          </parts.Instructions>
        </>
      )}
    </parts.Root>
  );
}
