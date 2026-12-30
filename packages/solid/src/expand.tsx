// A view that grows out of what opened it, over the whole window or a part of
// the page. Painted by the theme's expand.css and run by @risinghq/ui/expand.

import { expand } from "@risinghq/ui/expand";

import "@risinghq/ui/theme/expand.css";
import type { JSX } from "@solidjs/web";
import { createEffect, createSignal } from "solid-js";

export type ExpandProps = {
  open: boolean;
  /** Asks to close, on Escape. A close button in the view sets `open`. */
  onOpenChange: (open: boolean) => void;
  /** Names the view for a screen reader. */
  label: string;
  /** What the view grows out of and goes back into. Without one it fades. */
  from?: () => Element | null | undefined;
  /** What the view covers. Defaults to the window. */
  within?: () => Element | null | undefined;
  /** Fills the view, and starts at the size of what it grows out of. */
  picture?: () => JSX.Element;
  /** What is over the picture. `data-arrive` on an element makes it wait until
   * the view is nearly open. */
  children?: JSX.Element;
  class?: string;
  style?: JSX.CSSProperties;
};

export function Expand(props: ExpandProps): JSX.Element {
  const [root, setRoot] = createSignal<HTMLDialogElement>();
  createEffect(root, (el) =>
    el
      ? expand(el, () => ({
          from: () => props.from?.(),
          within: () => props.within?.(),
          onDismiss: () => props.onOpenChange(false),
        }))
      : undefined,
  );

  return (
    <dialog
      data-slot="expand"
      data-open={props.open ? "" : undefined}
      aria-label={props.label}
      class={props.class}
      style={props.style}
      ref={setRoot}
    >
      {props.picture ? (
        <div data-slot="expand-picture">{props.picture()}</div>
      ) : undefined}
      <div data-slot="expand-content">{props.children}</div>
    </dialog>
  );
}
