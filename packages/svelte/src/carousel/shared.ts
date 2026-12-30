// Written by scripts/svelte-from-solid.ts from packages/solid/src/carousel.tsx. Change that file and run `bun run svelte`.
import type { Content } from "../content.ts";

export type Slide = {
  /** Names the slide's indicator. */
  label: string;
  content: Content;
};

export type CarouselProps = {
  /** Names the carousel. */
  label: string;
  slides: Slide[];
  /** The current page, from 1. */
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  /** Wraps from the last slide to the first. */
  loop?: boolean;
  /** Whether it rotates. A controlled value ignores the motion preference. */
  playing?: boolean;
  /** Starts rotating, unless the reader prefers reduced motion. */
  defaultPlaying?: boolean;
  onPlayingChange?: (playing: boolean) => void;
  /** Milliseconds between automatic moves. Defaults to 5000. */
  interval?: number;
  /** The previous button's content. An `svg` replaces the arrow. */
  previous?: Content;
  /** The next button's content. An `svg` replaces the arrow. */
  next?: Content;
  /** Renders one dot per slide. Defaults to true. */
  indicators?: boolean;
  class?: string;
};
