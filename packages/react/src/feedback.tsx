// Feedback parts painted by the theme's feedback.css: a swap, a burst, a
// success check, a shimmer, streamed text and a motion list. The behaviour is
// @risinghq/ui/feedback and @risinghq/ui/flip.

import { burst } from "@risinghq/ui/feedback";
import { listMotion, type ListMovement } from "@risinghq/ui/flip";

import "@risinghq/ui/theme/feedback.css";
import {
  createContext,
  use,
  useCallback,
  useEffect,
  useReducer,
  useRef,
  type CSSProperties,
  type ReactNode,
} from "react";

import { replace } from "./own.ts";

export { burst, shake } from "@risinghq/ui/feedback";
export type { ListMovement } from "@risinghq/ui/flip";

const SwapContext = createContext("");

export type SwapProps = {
  /** The value of the SwapItem to show. */
  value: string;
  /** How the items trade places, besides fading: "scale", "blur", "rise". */
  movement?: string;
  className?: string;
  children: ReactNode;
};

/**
 * Trades one item for another in place, as an icon that turns into a check.
 * The items share one cell, so nothing around the swap moves. Assistive tech
 * reads only the shown item.
 */
export function Swap({
  value,
  movement = "scale blur",
  className,
  children,
}: SwapProps) {
  return (
    <span data-slot="swap" data-movement={movement} className={className}>
      <SwapContext value={value}>{children}</SwapContext>
    </span>
  );
}

export type SwapItemProps = {
  value: string;
  children: ReactNode;
};

export function SwapItem({ value, children }: SwapItemProps) {
  const current = use(SwapContext);
  return (
    <span
      data-slot="swap-item"
      data-current={current === value ? "" : undefined}
    >
      {children}
    </span>
  );
}

export type BurstProps = {
  /** Bursts each time this turns true after the first render. */
  when: boolean;
  /** Particles. Defaults to 8. */
  count?: number;
  className?: string;
  children: ReactNode;
};

/** Sends particles out from its children, as for a like. */
export function Burst({ when, count, className, children }: BurstProps) {
  const el = useRef<HTMLSpanElement>(null);
  const was = useRef(when);
  useEffect(() => {
    if (el.current && when && !was.current) burst(el.current, { count });
    was.current = when;
  }, [when, count]);
  return (
    <span data-slot="burst" className={className} ref={el}>
      {children}
    </span>
  );
}

export type SuccessCheckProps = {
  /** What the check confirms, for assistive tech. Without it the check is decoration. */
  label?: string;
  className?: string;
};

/** A check in a ring that draws itself when it appears. */
export function SuccessCheck({ label, className }: SuccessCheckProps) {
  return (
    <svg
      data-slot="success-check"
      className={className}
      viewBox="0 0 24 24"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <circle
        data-slot="success-check-ring"
        pathLength={1}
        cx="12"
        cy="12"
        r="10"
      />
      <path
        data-slot="success-check-mark"
        pathLength={1}
        d="m7 12.5 3.5 3.5 6.5-7"
      />
    </svg>
  );
}

export type ShimmerProps = {
  /** One pass of light as the text comes in, and then plain text. */
  once?: boolean;
  className?: string;
  children: ReactNode;
};

/** Text with a light sweeping across it, for work still running. */
export function Shimmer({ once, className, children }: ShimmerProps) {
  return (
    <span
      data-slot="shimmer"
      data-once={once ? "" : undefined}
      className={className}
    >
      {children}
    </span>
  );
}

export type StreamTextProps = {
  /** The text so far. Each growth fades in as its own chunk. */
  text: string;
  /** True while more text may arrive: shows a caret and sets aria-busy. */
  streaming: boolean;
  as?: "p" | "div" | "span";
  className?: string;
};

type Chunks = { text: string; streaming: boolean; starts: number[] };

/** Where each chunk starts in the text: a new one wherever the text grew. */
function nextChunks(last: Chunks, text: string, streaming: boolean): Chunks {
  const whole = text ? [0] : [];
  if (!streaming || !text.startsWith(last.text))
    return { text, streaming, starts: whole };
  if (text.length === last.text.length) return { ...last, streaming };
  return { text, streaming, starts: [...last.starts, last.text.length] };
}

/** Text that arrives in pieces, as a model's answer. */
export function StreamText({
  text,
  streaming,
  as: Tag = "p",
  className,
}: StreamTextProps) {
  const [last, setLast] = useReducer(replace<Chunks>, text, (first) =>
    nextChunks({ text: "", streaming: false, starts: [] }, first, false),
  );
  let chunks = last;
  if (last.text !== text || last.streaming !== streaming) {
    chunks = nextChunks(last, text, streaming);
    setLast(chunks);
  }
  return (
    <Tag
      data-slot="stream"
      className={className}
      aria-busy={streaming || undefined}
    >
      {/* Keyed by where it starts, so a chunk keeps its node and fades in once. */}
      {chunks.starts.map((start, i) => (
        <span key={start} data-slot="stream-chunk">
          {text.slice(start, chunks.starts[i + 1])}
        </span>
      ))}
      <span data-slot="stream-caret" aria-hidden="true" />
    </Tag>
  );
}

export type MotionListProps = {
  as?: "ul" | "ol" | "div";
  /** How a child enters and leaves, besides fading. Defaults to ["scale"]. */
  movement?: ListMovement[];
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
};

/**
 * A list whose children enter, leave and slide to new places as it changes.
 * Render it as usual; the motion follows the DOM.
 */
export function MotionList({
  as: Tag = "ul",
  movement,
  className,
  style,
  children,
}: MotionListProps) {
  const words = movement?.join(" ");
  const attach = useCallback(
    (el: HTMLElement | null) => {
      if (!el) return;
      return listMotion(el, {
        movement: words?.split(" ") as ListMovement[] | undefined,
      });
    },
    [words],
  );
  return (
    <Tag
      data-slot="motion-list"
      className={className}
      style={style}
      ref={attach}
    >
      {children}
    </Tag>
  );
}
