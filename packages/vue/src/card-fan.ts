// Written by scripts/vue-from-solid.ts from packages/solid/src/card-fan.tsx.
// Change that file and run `bun run vue`.

// A deck of cards that fans out in a row and lifts the one pointed at. Painted
// by the theme's card-fan.css and opened by @risinghq/ui/card-fan.

import { cardFan } from "@risinghq/ui/card-fan";

import { type Child } from "./component.ts";
import { createEffect, createSignal, elementRef, h, part } from "./part.ts";

import "@risinghq/ui/theme/components.css";
import "@risinghq/ui/theme/card-fan.css";

export type FanCard = {
  /** Names the card, and shows above it while it is lifted. */
  label: string;
  /** Fills the card. An image is cropped to it. */
  content: () => Child;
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

export const CardFan = part<CardFanProps>(
  "CardFan",
  { props: ["label", "cards", "onSelect"], booleans: [] },
  (props) => {
    const cards = () => props.cards;
    const [root, setRoot] = createSignal<HTMLElement>();
    createEffect(root, (el) => (el ? cardFan(el) : undefined));

    const face = (card: FanCard) =>
      h("span", { "data-slot": "card-fan-card" }, [card.content()]);

    return () =>
      h(
        "div",
        {
          "data-slot": "card-fan",
          role: "group",
          "aria-label": props.label,
          class: props.class,
          ref: elementRef(setRoot),
        },
        [
          h(
            "ul",
            {
              "data-slot": "card-fan-deck",
              style: { "--count": cards().length },
            },
            [
              cards().map((card, i) =>
                h(
                  "li",
                  { "data-slot": "card-fan-item", style: { "--index": i } },
                  [
                    card.href
                      ? h(
                          "a",
                          {
                            "data-slot": "card-fan-link",
                            "aria-label": card.label,
                            href: card.href,
                            draggable: "false",
                            onClick: () => props.onSelect?.(card),
                          },
                          [face(card)],
                        )
                      : h(
                          "button",
                          {
                            type: "button",
                            "data-slot": "card-fan-link",
                            "aria-label": card.label,
                            onClick: () => props.onSelect?.(card),
                          },
                          [face(card)],
                        ),
                    h(
                      "span",
                      { "data-slot": "card-fan-label", "aria-hidden": "true" },
                      [card.label],
                    ),
                  ],
                ),
              ),
            ],
          ),
          h("p", { "data-slot": "card-fan-caption", "aria-hidden": "true" }, [
            props.label,
          ]),
        ],
      );
  },
);
