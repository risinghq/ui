// Written by scripts/vue-from-solid.ts from packages/solid/src/dialog.tsx.
// Change that file and run `bun run vue`.

// A window over the page with a title, a body and actions, on the browser's
// own <dialog>.

import type { ButtonHTMLAttributes } from "vue";

import { component } from "./component.ts";
import { h, omit, part } from "./part.ts";

import "@risinghq/ui/theme/dialog.css";

import { Frame, type FramedProps } from "./window.ts";
import { useWords } from "./words.ts";

const SLOTS = {
  trigger: "dialog-trigger",
  content: "dialog-content",
  title: "dialog-title",
  description: "dialog-description",
};

export type DialogProps = FramedProps;

/** A modal window with a title, a body, actions and a close button. */
export const Dialog = part<DialogProps>(
  "Dialog",
  { props: [], booleans: [] },
  (props, { slots }) => {
    const words = useWords();
    return () =>
      h(
        Frame,
        {
          ...omit(props),
          slots: SLOTS,
          corner: h(DialogClose, { "aria-label": words.close }),
        },
        () => [slots.default?.()],
      );
  },
);

/** Closes the dialog around it, unless its click handler prevents that. */
export const DialogClose = component<ButtonHTMLAttributes>(
  (props, { slots }) => {
    return h(
      "button",
      { type: "button", ...props, "data-slot": "dialog-close" },
      [slots.default?.()],
    );
  },
);
