// Written by scripts/vue-from-solid.ts from packages/solid/src/board.tsx.
// Change that file and run `bun run vue`.

// Cards in columns, moved by dragging or with the keyboard.

import {
  board,
  type BoardCard,
  type BoardOptions,
  type BoardView,
} from "@risinghq/ui/board";
import { createParts } from "@ui-sdk/vue/primitive";

import { component, type Attrs, type Child } from "./component.ts";

import "@risinghq/ui/theme/components.css";
import "@risinghq/ui/theme/board.css";
import { Grip } from "./icons.ts";
import { h, omit } from "./part.ts";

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
  children?: (card: Card) => Child;
};

export type BoardProps<Card extends BoardCard = BoardCard> = Own<Card> &
  Omit<Attrs, keyof Own<Card>>;

export const Board = component<BoardProps<BoardCard>>((props, { slots }) => {
  return h(
    parts.Root,
    {
      "aria-label": props.label,
      opens: Boolean(props.onCardOpen),
      ...(omit(props, "label", "children") as unknown as BoardOptions),
    },
    ({ state }) => [
      (state.view as BoardView<BoardCard>[]).map((lane: any) =>
        h("div", { key: lane.column.value, "data-slot": "board-lane" }, [
          h("div", { "data-slot": "board-header" }, [
            h("span", null, [lane.column.label]),
            h(
              "span",
              {
                "data-slot": "board-count",
                role: "img",
                "aria-label": state.labels.count(
                  lane.cards.length,
                  lane.column.limit,
                ),
              },
              [
                lane.cards.length,
                lane.column.limit !== undefined
                  ? ` / ${lane.column.limit}`
                  : null,
              ],
            ),
          ]),
          h(
            parts.Column,
            { value: lane.column.value, "aria-label": lane.column.label },
            () => [
              lane.cards.map((card: any) =>
                h(parts.Card, { key: card.value, value: card.value }, () => [
                  h("div", { "data-slot": "board-body" }, [
                    slots.default?.(card) ?? card.label,
                  ]),
                  h(parts.Grip, null, () => [h(Grip)]),
                ]),
              ),
            ],
          ),
        ]),
      ),
      h(parts.Instructions, null, () => [
        state.labels.instructions,
        state.opens ? ` ${state.labels.open}` : null,
      ]),
    ],
  );
});
