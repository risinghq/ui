// Feedback parts painted by the theme's feedback.css: a swap, a burst, a
// success check, a shimmer, streamed text and a motion list. The behaviour is
// @risinghq/ui/feedback and @risinghq/ui/flip.

import { burst } from "@risinghq/ui/feedback";
import { listMotion, type ListMovement } from "@risinghq/ui/flip";

import "@risinghq/ui/theme/feedback.css";
import { Dynamic, type JSX } from "@solidjs/web";
import {
  For,
  createContext,
  createEffect,
  createMemo,
  createSignal,
  useContext,
} from "solid-js";

export { burst, shake } from "@risinghq/ui/feedback";
export type { ListMovement } from "@risinghq/ui/flip";

const SwapContext = createContext<() => string>();

export type SwapProps = {
  /** The value of the SwapItem to show. */
  value: string;
  /** How the items trade places, besides fading: "scale", "blur", "rise". */
  movement?: string;
  class?: string;
  children: JSX.Element;
};

/**
 * Trades one item for another in place, as an icon that turns into a check.
 * The items share one cell, so nothing around the swap moves. Assistive tech
 * reads only the shown item.
 */
export function Swap(props: SwapProps): JSX.Element {
  return (
    <span
      data-slot="swap"
      data-movement={props.movement ?? "scale blur"}
      class={props.class}
    >
      <SwapContext value={() => props.value}>{props.children}</SwapContext>
    </span>
  );
}

export type SwapItemProps = {
  value: string;
  children: JSX.Element;
};

export function SwapItem(props: SwapItemProps): JSX.Element {
  const current = useContext(SwapContext)!;
  return (
    <span
      data-slot="swap-item"
      data-current={current() === props.value ? "" : undefined}
    >
      {props.children}
    </span>
  );
}

export type BurstProps = {
  /** Bursts each time this turns true after the first render. */
  when: boolean;
  /** Particles. Defaults to 8. */
  count?: number;
  class?: string;
  children: JSX.Element;
};

/** Sends particles out from its children, as for a like. */
export function Burst(props: BurstProps): JSX.Element {
  const [el, setEl] = createSignal<HTMLElement>();
  let was: boolean | undefined;
  createEffect(
    () => ({ el: el(), on: props.when, count: props.count }),
    ({ el: node, on, count }) => {
      if (node && on && was === false) burst(node, { count });
      was = on;
    },
  );
  return (
    <span data-slot="burst" class={props.class} ref={setEl}>
      {props.children}
    </span>
  );
}

export type SuccessCheckProps = {
  /** What the check confirms, for assistive tech. Without it the check is decoration. */
  label?: string;
  class?: string;
};

/** A check in a ring that draws itself when it appears. */
export function SuccessCheck(props: SuccessCheckProps): JSX.Element {
  return (
    <svg
      data-slot="success-check"
      class={props.class}
      viewBox="0 0 24 24"
      role={props.label ? "img" : undefined}
      aria-label={props.label}
      aria-hidden={props.label ? undefined : "true"}
    >
      <circle
        data-slot="success-check-ring"
        pathLength="1"
        cx="12"
        cy="12"
        r="10"
      />
      <path
        data-slot="success-check-mark"
        pathLength="1"
        d="m7 12.5 3.5 3.5 6.5-7"
      />
    </svg>
  );
}

export type ShimmerProps = {
  /** One pass of light as the text comes in, and then plain text. */
  once?: boolean;
  class?: string;
  children: JSX.Element;
};

/** Text with a light sweeping across it, for work still running. */
export function Shimmer(props: ShimmerProps): JSX.Element {
  return (
    <span
      data-slot="shimmer"
      data-once={props.once ? "" : undefined}
      class={props.class}
    >
      {props.children}
    </span>
  );
}

export type StreamTextProps = {
  /** The text so far. Each growth fades in as its own chunk. */
  text: string;
  /** True while more text may arrive: shows a caret and sets aria-busy. */
  streaming: boolean;
  as?: "p" | "div" | "span";
  class?: string;
};

/** Text that arrives in pieces, as a model's answer. */
export function StreamText(props: StreamTextProps): JSX.Element {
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
  return (
    <Dynamic
      component={props.as ?? "p"}
      data-slot="stream"
      class={props.class}
      aria-busy={props.streaming ? "true" : undefined}
    >
      <For each={chunks()} keyed={false}>
        {(chunk) => <span data-slot="stream-chunk">{chunk()}</span>}
      </For>
      <span data-slot="stream-caret" aria-hidden="true" />
    </Dynamic>
  );
}

export type MotionListProps = {
  as?: "ul" | "ol" | "div";
  /** How a child enters and leaves, besides fading. Defaults to ["scale"]. */
  movement?: ListMovement[];
  class?: string;
  style?: JSX.CSSProperties;
  children: JSX.Element;
};

/**
 * A list whose children enter, leave and slide to new places as it changes.
 * Render it as usual; the motion follows the DOM.
 */
export function MotionList(props: MotionListProps): JSX.Element {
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
  return (
    <Dynamic
      component={props.as ?? "ul"}
      data-slot="motion-list"
      class={props.class}
      style={props.style}
      ref={setEl}
    >
      {props.children}
    </Dynamic>
  );
}
