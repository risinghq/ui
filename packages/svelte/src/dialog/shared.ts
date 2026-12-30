// Written by scripts/svelte-from-solid.ts from packages/solid/src/dialog.tsx. Change that file and run `bun run svelte`.
import type { FramedProps } from "../window.ts";

export const SLOTS = {
  trigger: "dialog-trigger",
  content: "dialog-content",
  title: "dialog-title",
  description: "dialog-description",
};

export type DialogProps = FramedProps;
