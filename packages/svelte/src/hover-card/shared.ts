import type { HTMLAnchorAttributes } from "svelte/elements";

// Written by scripts/svelte-from-solid.ts from packages/solid/src/hover-card.tsx. Change that file and run `bun run svelte`.
import type { Without, Content } from "../content.ts";

export type HoverCardProps = Without<HTMLAnchorAttributes, "ref" | "style"> & {
  /** The link's text. */
  trigger: Content;
  href: string;
  /** The preview shown on hover and focus. */
  children: Content;
  side?: "top" | "right" | "bottom" | "left";
  /** Ms the pointer rests on the link first. */
  delay?: number;
  /** Ms it may be off both before the preview goes. */
  closeDelay?: number;
  style?: string;
};
