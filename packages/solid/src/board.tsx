// Cards in columns, moved by dragging or with the keyboard.

import {
  board,
  type BoardCard,
  type BoardOptions,
  type BoardView,
} from "@risinghq/ui/board";
import type { ComponentProps, JSX } from "@solidjs/web";

import "@risinghq/ui/theme/components.css";
import "@risinghq/ui/theme/board.css";
import { createParts } from "@ui-sdk/solid/primitive";
import { type Accessor, For, Show, omit } from "solid-js";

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
  children?: (card: Accessor<Card>) => JSX.Element;
};

export type BoardProps<Card extends BoardCard = BoardCard> = Own<Card> &
  Omit<ComponentProps<"div">, keyof Own<Card>>;

export function Board<Card extends BoardCard>(props: BoardProps<Card>) {
  return (
    <parts.Root
      aria-label={props.label}
      opens={Boolean(props.onCardOpen)}
      {...(omit(props, "label", "children") as unknown as BoardOptions)}
    >
      {(state) => (
        <>
          <For
            each={state.view as BoardView<Card>[]}
            keyed={({ column }) => column.value}
          >
            {(lane) => (
              <div data-slot="board-lane">
                <div data-slot="board-header">
                  <span>{lane().column.label}</span>
                  <span
                    data-slot="board-count"
                    role="img"
                    aria-label={state.labels.count(
                      lane().cards.length,
                      lane().column.limit,
                    )}
                  >
                    {lane().cards.length}
                    <Show when={lane().column.limit !== undefined}>
                      {` / ${lane().column.limit}`}
                    </Show>
                  </span>
                </div>
                <parts.Column
                  value={lane().column.value}
                  aria-label={lane().column.label}
                >
                  <For each={lane().cards} keyed={(card) => card.value}>
                    {(card) => (
                      <parts.Card value={card().value}>
                        <div data-slot="board-body">
                          {props.children?.(card) ?? card().label}
                        </div>
                        <parts.Grip>
                          <Grip />
                        </parts.Grip>
                      </parts.Card>
                    )}
                  </For>
                </parts.Column>
              </div>
            )}
          </For>
          <parts.Instructions>
            {state.labels.instructions}
            <Show when={state.opens}>{` ${state.labels.open}`}</Show>
          </parts.Instructions>
        </>
      )}
    </parts.Root>
  );
}
