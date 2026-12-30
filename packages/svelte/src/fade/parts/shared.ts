import type { HTMLAttributes, HTMLButtonAttributes } from "svelte/elements";

// Written by scripts/svelte-from-solid.ts from packages/solid/src/fade/parts.tsx. Change that file and run `bun run svelte`.
import { createContext } from "../../part.svelte.ts";

export type FadeCarouselOptions = {
  /** How many slides there are. */
  count: number;
  /** The current page, from 1. */
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  /** Lets the arrows wrap. Rotation always does. */
  loop?: boolean;
  /** Whether it rotates. A controlled value is used as given, so the caller
   * owns the reduced-motion preference too. */
  playing?: boolean;
  /** Starts rotating, unless the reader prefers reduced motion. */
  defaultPlaying?: boolean;
  /** Called when the reader stops or starts the rotation. */
  onPlayingChange?: (playing: boolean) => void;
  /** Milliseconds each slide shows while rotating. Defaults to 5000. */
  interval?: number;
};

export type Fade = {
  id: string;
  page(): number;
  count(): number;
  loop(): boolean;
  playing(): boolean;
  /** A move the reader made, which ends the rotation. */
  go(page: number): void;
  setPlaying(playing: boolean): void;
};

export const FadeContext = createContext<Fade>();

export type DivProps = HTMLAttributes<HTMLDivElement>;
export type ButtonProps = HTMLButtonAttributes;

export const on = (state: boolean) => (state ? "" : undefined);

/** Runs the caller's own handler, then says whether to go on. */
export function passed(handler: unknown, event: Event): boolean {
  if (typeof handler === "function") handler(event);
  return !event.defaultPrevented;
}
