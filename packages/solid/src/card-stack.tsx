// A pile of cards to throw off one by one. Painted by the theme's
// card-stack.css and run by @risinghq/ui/card-stack.

import { cardStack, type Throw } from "@risinghq/ui/card-stack";

import "@risinghq/ui/theme/card-stack.css";
import type { JSX } from "@solidjs/web";
import { For, createEffect, createMemo, createSignal, untrack } from "solid-js";

export type StackCard = {
  value: string;
  content: () => JSX.Element;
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
  class?: string;
  style?: JSX.CSSProperties;
};

export function CardStack(props: CardStackProps): JSX.Element {
  const [root, setRoot] = createSignal<HTMLElement>();
  const [own, setOwn] = createSignal(untrack(() => props.defaultValue));
  const top = createMemo(() => {
    const value = props.value ?? own();
    return Math.max(
      props.cards.findIndex((card) => card.value === value),
      0,
    );
  });
  const depthOf = (index: number) =>
    (index - top() + props.cards.length) % props.cards.length;

  const onThrow = (direction: Throw) => {
    const thrown = props.cards[top()]!;
    const next = props.cards[(top() + 1) % props.cards.length]!;
    setOwn(next.value);
    props.onThrow?.(thrown.value, direction);
    props.onValueChange?.(next.value);
  };
  createEffect(root, (el) =>
    el ? cardStack(el, () => ({ onThrow })) : undefined,
  );

  return (
    <div
      data-slot="card-stack"
      role="group"
      aria-label={props.label}
      aria-keyshortcuts="ArrowLeft ArrowRight"
      tabindex={0}
      class={props.class}
      style={props.style}
      ref={setRoot}
    >
      <For each={props.cards}>
        {(card, index) => (
          <div
            data-slot="card-stack-card"
            data-top={depthOf(index()) === 0 ? "" : undefined}
            inert={depthOf(index()) !== 0}
            style={{ "--stack-depth": depthOf(index()) }}
          >
            {card.content()}
          </div>
        )}
      </For>
    </div>
  );
}
