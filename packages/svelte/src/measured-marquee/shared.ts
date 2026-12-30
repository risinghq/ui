// Written by scripts/svelte-from-solid.ts from packages/solid/src/measured-marquee.tsx. Change that file and run `bun run svelte`.
import type { MarqueeProps } from "../marquee/row.ts";

export type MeasuredMarqueeProps = MarqueeProps & {
  /** Pixels per second, whatever the items add up to. */
  speed?: number;
};
