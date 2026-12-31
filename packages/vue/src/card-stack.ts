// Written by scripts/vue-from-solid.ts from packages/solid/src/card-stack.tsx.
// Change that file and run `bun run vue`.

// A pile of cards to throw off one by one. Painted by the theme's
// card-stack.css and run by @risinghq/ui/card-stack.

import { cardStack, type Throw } from "@risinghq/ui/card-stack";
import type { CSSProperties } from "vue";

import type { Child } from "./component.ts";
import {
  createEffect,
  createMemo,
  createSignal,
  elementRef,
  h,
  part,
} from "./part.ts";

import "@risinghq/ui/theme/card-stack.css";

export type StackCard = {
  value: string;
  content: () => Child;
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
  style?: CSSProperties;
};

export const CardStack = part<CardStackProps>(
  "CardStack",
  {
    props: [
      "label",
      "cards",
      "value",
      "defaultValue",
      "onValueChange",
      "onThrow",
    ],
    booleans: [],
  },
  (props) => {
    const [root, setRoot] = createSignal<HTMLElement>();
    const [own, setOwn] = createSignal((() => props.defaultValue)());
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

    return () =>
      h(
        "div",
        {
          "data-slot": "card-stack",
          role: "group",
          "aria-label": props.label,
          "aria-keyshortcuts": "ArrowLeft ArrowRight",
          tabindex: 0,
          class: props.class,
          style: props.style,
          ref: elementRef(setRoot),
        },
        [
          props.cards.map((card, index) =>
            h(
              "div",
              {
                "data-slot": "card-stack-card",
                "data-top": depthOf(index) === 0 ? "" : undefined,
                inert: depthOf(index) !== 0,
                style: { "--stack-depth": depthOf(index) },
              },
              [card.content()],
            ),
          ),
        ],
      );
  },
);
