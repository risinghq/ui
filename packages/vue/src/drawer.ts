// Written by scripts/vue-from-solid.ts from packages/solid/src/drawer.tsx.
// Change that file and run `bun run vue`.

// A sheet that slides in from an edge, on the browser's own <dialog>.

import type { ButtonHTMLAttributes } from "vue";

import { component } from "./component.ts";
import { h, omit } from "./part.ts";

import "@risinghq/ui/theme/drawer.css";

import { Frame, type FramedProps } from "./window.ts";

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
export const Drawer = component<DrawerProps>((props, { slots }) => {
  const rest = () => omit(props, "side");
  return h(
    Frame,
    {
      ...rest(),
      slots: SLOTS,
      "data-side": props.side ?? "bottom",
      swipeTo: WAY_OUT[props.side ?? "bottom"],
    },
    () => [slots.default?.()],
  );
});

/** Closes the drawer around it, unless its click handler prevents that. */
export const DrawerClose = component<ButtonHTMLAttributes>(
  (props, { slots }) => {
    return h(
      "button",
      { type: "button", ...props, "data-slot": "drawer-close" },
      [slots.default?.()],
    );
  },
);
