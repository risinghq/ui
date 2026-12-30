import type { ListMovement } from "@risinghq/ui/flip";

import type { Content } from "../content.ts";
// Written by scripts/svelte-from-solid.ts from packages/solid/src/feedback.tsx. Change that file and run `bun run svelte`.
import { createContext } from "../part.svelte.ts";

export const SwapContext = createContext<() => string>();

export type SwapProps = {
  /** The value of the SwapItem to show. */
  value: string;
  /** How the items trade places, besides fading: "scale", "blur", "rise". */
  movement?: string;
  class?: string;
  children: Content;
};

export type SwapItemProps = {
  value: string;
  children: Content;
};

export type BurstProps = {
  /** Bursts each time this turns true after the first render. */
  when: boolean;
  /** Particles. Defaults to 8. */
  count?: number;
  class?: string;
  children: Content;
};

export type SuccessCheckProps = {
  /** What the check confirms, for assistive tech. Without it the check is decoration. */
  label?: string;
  class?: string;
};

export type ShimmerProps = {
  /** One pass of light as the text comes in, and then plain text. */
  once?: boolean;
  class?: string;
  children: Content;
};

export type StreamTextProps = {
  /** The text so far. Each growth fades in as its own chunk. */
  text: string;
  /** True while more text may arrive: shows a caret and sets aria-busy. */
  streaming: boolean;
  as?: "p" | "div" | "span";
  class?: string;
};

export type MotionListProps = {
  as?: "ul" | "ol" | "div";
  /** How a child enters and leaves, besides fading. Defaults to ["scale"]. */
  movement?: ListMovement[];
  class?: string;
  style?: string;
  children: Content;
};
