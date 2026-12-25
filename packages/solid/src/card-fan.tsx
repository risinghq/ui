// A deck of cards that fans out in a row and lifts the one pointed at. Painted
// by the theme's card-fan.css and opened by @risinghq/ui/card-fan.

import { cardFan } from "@risinghq/ui/card-fan";

import "@risinghq/ui/theme/components.css";
import "@risinghq/ui/theme/card-fan.css";
import type { JSX } from "@solidjs/web";
import { For, Show, createEffect, createMemo, createSignal } from "solid-js";

export type FanCard = {
  /** Names the card, and shows above it while it is lifted. */
  label: string;
  /** Fills the card. An image is cropped to it. */
  content: () => JSX.Element;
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

export function CardFan(props: CardFanProps): JSX.Element {
  const cards = createMemo(() => props.cards);
  const [root, setRoot] = createSignal<HTMLElement>();
  createEffect(root, (el) => (el ? cardFan(el) : undefined));

  const face = (card: FanCard) => (
    <span data-slot="card-fan-card">{card.content()}</span>
  );

  return (
    <div
      data-slot="card-fan"
      role="group"
      aria-label={props.label}
      class={props.class}
      ref={setRoot}
    >
      <ul data-slot="card-fan-deck" style={{ "--count": cards().length }}>
        <For each={cards()}>
          {(card, i) => (
            <li data-slot="card-fan-item" style={{ "--index": i() }}>
              <Show
                when={card.href}
                fallback={
                  <button
                    type="button"
                    data-slot="card-fan-link"
                    aria-label={card.label}
                    onClick={() => props.onSelect?.(card)}
                  >
                    {face(card)}
                  </button>
                }
              >
                <a
                  data-slot="card-fan-link"
                  aria-label={card.label}
                  href={card.href}
                  draggable={false}
                  onClick={() => props.onSelect?.(card)}
                >
                  {face(card)}
                </a>
              </Show>
              <span data-slot="card-fan-label" aria-hidden="true">
                {card.label}
              </span>
            </li>
          )}
        </For>
      </ul>
      <p data-slot="card-fan-caption" aria-hidden="true">
        {props.label}
      </p>
    </div>
  );
}
