// Written by scripts/vue-from-solid.ts from packages/solid/src/feedback.tsx.
// Change that file and run `bun run vue`.

// Feedback parts painted by the theme's feedback.css: a swap, a burst, a
// success check, a shimmer, streamed text and a motion list. The behaviour is
// @risinghq/ui/feedback and @risinghq/ui/flip.

import { burst } from "@risinghq/ui/feedback";
import { listMotion, type ListMovement } from "@risinghq/ui/flip";
import { type CSSProperties } from "vue";

import { component, type Child } from "./component.ts";
import {
  createContext,
  createEffect,
  createMemo,
  createSignal,
  elementRef,
  h,
  part,
  provideContext,
  useContext,
} from "./part.ts";

import "@risinghq/ui/theme/feedback.css";

export { burst, shake } from "@risinghq/ui/feedback";
export type { ListMovement } from "@risinghq/ui/flip";

const SwapContext = createContext<() => string>();

export type SwapProps = {
  /** The value of the SwapItem to show. */
  value: string;
  /** How the items trade places, besides fading: "scale", "blur", "rise". */
  movement?: string;
  class?: string;
  children: Child;
};

/**
 * Trades one item for another in place, as an icon that turns into a check.
 * The items share one cell, so nothing around the swap moves. Assistive tech
 * reads only the shown item.
 */
export const Swap = part<SwapProps>(
  "Swap",
  { props: ["value", "movement"], booleans: [] },
  (props, { slots }) => {
    provideContext(SwapContext, () => props.value);
    return () =>
      h(
        "span",
        {
          "data-slot": "swap",
          "data-movement": props.movement ?? "scale blur",
          class: props.class,
        },
        [slots.default?.()],
      );
  },
);

export type SwapItemProps = {
  value: string;
  children: Child;
};

export const SwapItem = part<SwapItemProps>(
  "SwapItem",
  { props: ["value"], booleans: [] },
  (props, { slots }) => {
    const current = useContext(SwapContext)!;
    return () =>
      h(
        "span",
        {
          "data-slot": "swap-item",
          "data-current": current() === props.value ? "" : undefined,
        },
        [slots.default?.()],
      );
  },
);

export type BurstProps = {
  /** Bursts each time this turns true after the first render. */
  when: boolean;
  /** Particles. Defaults to 8. */
  count?: number;
  class?: string;
  children: Child;
};

/** Sends particles out from its children, as for a like. */
export const Burst = part<BurstProps>(
  "Burst",
  { props: ["count"], booleans: ["when"] },
  (props, { slots }) => {
    const [el, setEl] = createSignal<HTMLElement>();
    let was: boolean | undefined;
    createEffect(
      () => ({ el: el(), on: props.when, count: props.count }),
      ({ el: node, on, count }) => {
        if (node && on && was === false) burst(node, { count });
        was = on;
      },
    );
    return () =>
      h(
        "span",
        { "data-slot": "burst", class: props.class, ref: elementRef(setEl) },
        [slots.default?.()],
      );
  },
);

export type SuccessCheckProps = {
  /** What the check confirms, for assistive tech. Without it the check is decoration. */
  label?: string;
  class?: string;
};

/** A check in a ring that draws itself when it appears. */
export const SuccessCheck = component<SuccessCheckProps>((props) => {
  return h(
    "svg",
    {
      "data-slot": "success-check",
      class: props.class,
      viewBox: "0 0 24 24",
      role: props.label ? "img" : undefined,
      "aria-label": props.label,
      "aria-hidden": props.label ? undefined : "true",
    },
    [
      h("circle", {
        "data-slot": "success-check-ring",
        pathLength: "1",
        cx: "12",
        cy: "12",
        r: "10",
      }),
      h("path", {
        "data-slot": "success-check-mark",
        pathLength: "1",
        d: "m7 12.5 3.5 3.5 6.5-7",
      }),
    ],
  );
});

export type ShimmerProps = {
  /** One pass of light as the text comes in, and then plain text. */
  once?: boolean;
  class?: string;
  children: Child;
};

/** Text with a light sweeping across it, for work still running. */
export const Shimmer = component<ShimmerProps>(
  (props, { slots }) => {
    return h(
      "span",
      {
        "data-slot": "shimmer",
        "data-once": props.once ? "" : undefined,
        class: props.class,
      },
      [slots.default?.()],
    );
  },
  ["once"],
);

export type StreamTextProps = {
  /** The text so far. Each growth fades in as its own chunk. */
  text: string;
  /** True while more text may arrive: shows a caret and sets aria-busy. */
  streaming: boolean;
  as?: "p" | "div" | "span";
  class?: string;
};

/** Text that arrives in pieces, as a model's answer. */
export const StreamText = part<StreamTextProps>(
  "StreamText",
  { props: ["text", "as"], booleans: ["streaming"] },
  (props) => {
    const chunks = createMemo<string[]>((prev) => {
      const text = props.text;
      const whole = text ? [text] : [];
      if (!props.streaming || !prev) return whole;
      const shown = prev.join("");
      if (!text.startsWith(shown)) return whole;
      return text.length > shown.length
        ? [...prev, text.slice(shown.length)]
        : prev;
    });
    return () =>
      h(
        props.as ?? "p",
        {
          "data-slot": "stream",
          class: props.class,
          "aria-busy": props.streaming ? "true" : undefined,
        },
        [
          chunks().map((chunk) =>
            h("span", { "data-slot": "stream-chunk" }, [chunk]),
          ),
          h("span", { "data-slot": "stream-caret", "aria-hidden": "true" }),
        ],
      );
  },
);

export type MotionListProps = {
  as?: "ul" | "ol" | "div";
  /** How a child enters and leaves, besides fading. Defaults to ["scale"]. */
  movement?: ListMovement[];
  class?: string;
  style?: CSSProperties;
  children: Child;
};

/**
 * A list whose children enter, leave and slide to new places as it changes.
 * Render it as usual; the motion follows the DOM.
 */
export const MotionList = part<MotionListProps>(
  "MotionList",
  { props: ["as", "movement"], booleans: [] },
  (props, { slots }) => {
    const [el, setEl] = createSignal<HTMLElement>();
    createEffect(
      () => ({ el: el(), movement: props.movement?.join(" ") }),
      ({ el: node, movement }) =>
        node
          ? listMotion(node, {
              movement: movement?.split(" ") as ListMovement[] | undefined,
            })
          : undefined,
    );
    return () =>
      h(
        props.as ?? "ul",
        {
          "data-slot": "motion-list",
          class: props.class,
          style: props.style,
          ref: elementRef(setEl),
        },
        [slots.default?.()],
      );
  },
);
