// Written by scripts/svelte-from-solid.ts from packages/solid/src/drawer.tsx. Change that file and run `bun run svelte`.
import type { FramedProps } from "../window.ts";

export const SLOTS = {
  trigger: "drawer-trigger",
  content: "drawer-content",
  title: "drawer-title",
  description: "drawer-description",
};

export const WAY_OUT = {
  top: "up",
  right: "right",
  bottom: "down",
  left: "left",
} as const;

export type DrawerProps = FramedProps & {
  /** The edge it slides in from, "bottom" by default. */
  side?: "top" | "right" | "bottom" | "left";
};
