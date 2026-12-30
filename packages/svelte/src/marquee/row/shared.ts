// Written by scripts/svelte-from-solid.ts from packages/solid/src/marquee/row.tsx. Change that file and run `bun run svelte`.
import type { Content } from "../../content.ts";

export type MarqueeProps = {
  children: Content;
  /** Names the row for assistive tech. */
  label?: string;
  /** Slides the row the other way. */
  reverse?: boolean;
  /** Holds the row under the pointer. Defaults to true. Focus always holds it. */
  pauseOnHover?: boolean;
  class?: string;
  style?: string;
};
