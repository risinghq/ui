// Written by scripts/svelte-from-solid.ts from packages/solid/src/scroll-area.tsx. Change that file and run `bun run svelte`.
import type { Content } from "../content.ts";

export type ScrollAreaProps = {
  /** Names the region for screen readers. */
  label: string;
  /** A CSS length, like "16rem". Without it, give the area a height. */
  height?: string;
  children: Content;
  class?: string;
};
