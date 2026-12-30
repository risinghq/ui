// Written by scripts/svelte-from-solid.ts from packages/solid/src/expand.tsx. Change that file and run `bun run svelte`.
import type { Snippet } from "svelte";

import type { Content } from "../content.ts";

export type ExpandProps = {
  open: boolean;
  /** Asks to close, on Escape. A close button in the view sets `open`. */
  onOpenChange?: (open: boolean) => void;
  /** Names the view for a screen reader. */
  label: string;
  /** What the view grows out of and goes back into. Without one it fades. */
  from?: () => Element | null | undefined;
  /** Covers the box around it rather than the window. The box needs a
   * position. */
  inside?: boolean;
  /** Fills the view, and starts at the size of what it grows out of. */
  picture?: Snippet;
  /** What is over the picture. `data-arrive` on an element makes it wait until
   * the view is nearly open, or for the milliseconds it names. */
  children?: Content;
  class?: string;
  style?: string;
};
