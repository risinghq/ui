import type { PolaroidPlace } from "@risinghq/ui/polaroids";

// Written by scripts/svelte-from-solid.ts from packages/solid/src/motifs.tsx. Change that file and run `bun run svelte`.
import type { Content } from "../content.ts";

export type WordRotatorProps = {
  words: string[];
  /** Milliseconds each word shows. Defaults to 3000. */
  interval?: number;
  /**
   * Follows a media element in place of the interval: the media times, in
   * seconds, at which the next word enters.
   */
  cues?: number[];
  /** The element `cues` follows. The first word holds until it is set. */
  media?: HTMLMediaElement | null;
  class?: string;
};

export type PolaroidProps = {
  src: string;
  alt: string;
  caption?: Content;
  /** Degrees of rest tilt. */
  tilt?: number;
  class?: string;
  style?: string;
};

export type PolaroidPhoto = PolaroidPlace & {
  src: string;
  alt: string;
  caption?: Content;
};

export type PolaroidStackProps = {
  /** Names the stack. */
  label: string;
  photos: PolaroidPhoto[];
  class?: string;
};

export type NumberTickerProps = {
  value: number;
  /** Where the count starts. Defaults to 0. */
  from?: number;
  /** Milliseconds the count takes. Defaults to 1200. */
  duration?: number;
  /** Fixed, so the server and the browser print the same digits. */
  locale?: string;
  format?: Intl.NumberFormatOptions;
  class?: string;
};

export type NumberRollProps = {
  value: number;
  /** Fixed, so the server and the browser print the same digits. */
  locale?: string;
  format?: Intl.NumberFormatOptions;
  class?: string;
};

export type ScrambleTextProps = {
  text: string;
  /** Milliseconds until a new text settles. Defaults to 500. */
  duration?: number;
  class?: string;
};

export type WordRevealProps = {
  text: string;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  /** The data-reveal movement each word adds: "rise", "blur", "rise blur". */
  movement?: string;
  class?: string;
};
