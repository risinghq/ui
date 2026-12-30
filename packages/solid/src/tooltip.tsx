// A short label by its trigger, on the browser's own popover.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/tooltip.css";
import "@risinghq/ui/theme/overlay.css";
import { restPopup } from "@risinghq/ui/popup";
import type { JSX } from "@solidjs/web";
import { createEffect, createSignal, createUniqueId, omit } from "solid-js";

export type TooltipProps = Omit<
  JSX.ButtonHTMLAttributes<HTMLButtonElement>,
  "content" | "ref" | "style"
> & {
  /** The text shown on hover and focus. */
  content: JSX.Element;
  /** The trigger button's label. */
  children: JSX.Element;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  side?: "top" | "right" | "bottom" | "left";
  /** Ms the pointer rests on the trigger first. */
  delay?: number;
  /** Ms it may be off both before the label goes. */
  closeDelay?: number;
  style?: JSX.CSSProperties;
};

/** A short label shown while the pointer rests on, or focus is on, its trigger. */
export function Tooltip(props: TooltipProps) {
  const rest = omit(
    props,
    "content",
    "variant",
    "side",
    "delay",
    "closeDelay",
    "style",
  );
  const id = createUniqueId();
  const [button, setButton] = createSignal<HTMLElement>();
  const [panel, setPanel] = createSignal<HTMLElement>();

  createEffect(
    () => ({ trigger: button(), popover: panel() }),
    ({ trigger, popover }) => {
      if (!trigger || !popover) return;
      return restPopup(trigger, popover, () => ({
        delay: props.delay ?? 200,
        closeDelay: props.closeDelay ?? 0,
      }));
    },
  );

  // The label is a span, since the trigger may stand in a paragraph.
  return (
    <>
      <button
        type="button"
        {...rest}
        style={{ ...props.style, "anchor-name": `--${id}` }}
        data-slot="tooltip-trigger"
        data-variant={props.variant === "secondary" ? undefined : props.variant}
        aria-describedby={id}
        ref={setButton}
      />
      <span
        id={id}
        style={{ "position-anchor": `--${id}` }}
        popover="manual"
        role="tooltip"
        data-slot="tooltip-content"
        data-anchored=""
        data-side={props.side ?? "top"}
        ref={setPanel}
      >
        {props.content}
      </span>
    </>
  );
}
