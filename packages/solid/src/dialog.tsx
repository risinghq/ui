// A window over the page with a title, a body and actions, on the browser's
// own <dialog>.

import "@risinghq/ui/theme/dialog.css";
import type { JSX } from "@solidjs/web";

import { Frame, type FramedProps } from "./window.tsx";
import { useWords } from "./words.tsx";

const SLOTS = {
  trigger: "dialog-trigger",
  content: "dialog-content",
  title: "dialog-title",
  description: "dialog-description",
};

export type DialogProps = FramedProps;

/** A modal window with a title, a body, actions and a close button. */
export function Dialog(props: DialogProps) {
  const words = useWords();
  return (
    <Frame
      {...props}
      slots={SLOTS}
      corner={<DialogClose aria-label={words.close} />}
    />
  );
}

/** Closes the dialog around it, unless its click handler prevents that. */
export function DialogClose(
  props: JSX.ButtonHTMLAttributes<HTMLButtonElement>,
) {
  return <button type="button" {...props} data-slot="dialog-close" />;
}
