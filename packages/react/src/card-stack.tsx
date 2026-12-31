// A pile of cards to throw off one by one. Painted by the theme's
// card-stack.css and run by @risinghq/ui/card-stack.

import { cardStack, type Throw } from "@risinghq/ui/card-stack";

import "@risinghq/ui/theme/card-stack.css";
import {
  useEffect,
  useEffectEvent,
  useRef,
  type CSSProperties,
  type ReactNode,
} from "react";

import { useOwn } from "./own.ts";

export type StackCard = {
  value: string;
  content: () => ReactNode;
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
  className?: string;
  style?: CSSProperties;
};

export function CardStack({
  label,
  cards,
  value,
  defaultValue,
  onValueChange,
  onThrow,
  className,
  style,
}: CardStackProps) {
  const root = useRef<HTMLDivElement>(null);
  const [shown, change] = useOwn(value, defaultValue, onValueChange);
  const top = Math.max(
    cards.findIndex((card) => card.value === shown),
    0,
  );

  const throwOff = (direction: Throw) => {
    const thrown = cards[top]!;
    const next = cards[(top + 1) % cards.length]!;
    onThrow?.(thrown.value, direction);
    change(next.value);
  };
  const latest = useEffectEvent(() => ({ onThrow: throwOff }));
  useEffect(() => cardStack(root.current!, latest), []);

  return (
    <div
      data-slot="card-stack"
      role="group"
      aria-label={label}
      aria-keyshortcuts="ArrowLeft ArrowRight"
      tabIndex={0}
      className={className}
      style={style}
      ref={root}
    >
      {cards.map((card, index) => {
        const depth = (index - top + cards.length) % cards.length;
        return (
          <div
            key={card.value}
            data-slot="card-stack-card"
            data-top={depth === 0 ? "" : undefined}
            inert={depth !== 0}
            style={{ "--stack-depth": depth } as CSSProperties}
          >
            {card.content()}
          </div>
        );
      })}
    </div>
  );
}
