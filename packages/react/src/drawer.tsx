// A sheet that slides in from an edge, on the browser's own <dialog>.

import "@risinghq/ui/theme/drawer.css";
import type { ComponentProps } from "react";

import { Frame, type FramedProps } from "./window.tsx";

const SLOTS = {
  trigger: "drawer-trigger",
  content: "drawer-content",
  title: "drawer-title",
  description: "drawer-description",
};

const WAY_OUT = {
  top: "up",
  right: "right",
  bottom: "down",
  left: "left",
} as const;

export type DrawerProps = FramedProps & {
  /** The edge it slides in from, "bottom" by default. */
  side?: "top" | "right" | "bottom" | "left";
};

/**
 * A sheet that slides in from an edge, with a title, a body and actions. A
 * finger can throw it back over that edge. `modal={false}` leaves the page
 * behind it lit and in use.
 */
export function Drawer({ side = "bottom", ...rest }: DrawerProps) {
  const attributes = { ...rest, "data-side": side };
  return <Frame {...attributes} slots={SLOTS} swipeTo={WAY_OUT[side]} />;
}

/** Closes the drawer around it, unless its click handler prevents that. */
export function DrawerClose(props: ComponentProps<"button">) {
  return <button type="button" {...props} data-slot="drawer-close" />;
}
