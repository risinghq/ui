// A deck of cards that fans out in a row and lifts the one pointed at. Painted
// by the theme's card-fan.css and opened by @risinghq/ui/card-fan.

import { cardFan } from "@risinghq/ui/card-fan";

import "@risinghq/ui/theme/components.css";
import "@risinghq/ui/theme/card-fan.css";
import type { CSSProperties, ReactNode } from "react";

export type FanCard = {
  /** Names the card, and shows above it while it is lifted. */
  label: string;
  /** Fills the card. An image is cropped to it. */
  content: () => ReactNode;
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
  className?: string;
};

// A stable ref, so a render does not close an open deck.
const attachFan = (el: HTMLElement | null) => (el ? cardFan(el) : undefined);

export function CardFan({ label, cards, onSelect, className }: CardFanProps) {
  return (
    <div
      data-slot="card-fan"
      role="group"
      aria-label={label}
      className={className}
      ref={attachFan}
    >
      <ul
        data-slot="card-fan-deck"
        style={{ "--count": cards.length } as CSSProperties}
      >
        {cards.map((card, i) => {
          const shared = {
            "data-slot": "card-fan-link",
            "aria-label": card.label,
            onClick: () => onSelect?.(card),
            children: <span data-slot="card-fan-card">{card.content()}</span>,
          };
          return (
            <li
              key={card.label}
              data-slot="card-fan-item"
              style={{ "--index": i } as CSSProperties}
            >
              {card.href ? (
                <a {...shared} href={card.href} draggable={false} />
              ) : (
                <button type="button" {...shared} />
              )}
              <span data-slot="card-fan-label" aria-hidden="true">
                {card.label}
              </span>
            </li>
          );
        })}
      </ul>
      <p data-slot="card-fan-caption" aria-hidden="true">
        {label}
      </p>
    </div>
  );
}
