import type { HTMLAttributes } from "svelte/elements";

// Written by scripts/svelte-from-solid.ts from packages/solid/src/panel.tsx. Change that file and run `bun run svelte`.
import type { Without } from "../content.ts";

export type ClosingPanelProps = Without<
  HTMLAttributes<HTMLDivElement>,
  "ref" | "hidden"
> & {
  isOpen: boolean;
  /** The property that holds the height while the panel moves. */
  size: `--${string}`;
  /** The browser found text inside the closed panel and is showing it. */
  onFind: () => void;
};
