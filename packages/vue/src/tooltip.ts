// Written by scripts/vue-from-solid.ts from packages/solid/src/tooltip.tsx.
// Change that file and run `bun run vue`.

// A short label by its trigger, on the browser's own popover.

import { restPopup } from "@risinghq/ui/popup";
import { type ButtonHTMLAttributes, type CSSProperties, useId } from "vue";

import type { Child } from "./component.ts";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/tooltip.css";
import "@risinghq/ui/theme/overlay.css";
import {
  createEffect,
  createSignal,
  elementRef,
  h,
  omit,
  part,
} from "./part.ts";

export type TooltipProps = Omit<
  ButtonHTMLAttributes,
  "content" | "ref" | "style"
> & {
  /** The text shown on hover and focus. */
  content: Child;
  /** The trigger button's label. */
  children: Child;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  side?: "top" | "right" | "bottom" | "left";
  /** Ms the pointer rests on the trigger first. */
  delay?: number;
  /** Ms it may be off both before the label goes. */
  closeDelay?: number;
  style?: CSSProperties;
};

/** A short label shown while the pointer rests on, or focus is on, its trigger. */
export const Tooltip = part<TooltipProps>(
  "Tooltip",
  {
    props: ["content", "variant", "side", "delay", "closeDelay"],
    booleans: [],
  },
  (props, { slots }) => {
    const rest = () =>
      omit(props, "content", "variant", "side", "delay", "closeDelay", "style");
    const id = useId();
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
    return () => [
      h(
        "button",
        {
          type: "button",
          ...rest(),
          style: { ...props.style, "anchor-name": `--${id}` },
          "data-slot": "tooltip-trigger",
          "data-variant":
            props.variant === "secondary" ? undefined : props.variant,
          "aria-describedby": id,
          ref: elementRef(setButton),
        },
        [slots.default?.()],
      ),
      h(
        "span",
        {
          id,
          style: { "position-anchor": `--${id}` },
          popover: "manual",
          role: "tooltip",
          "data-slot": "tooltip-content",
          "data-anchored": "",
          "data-side": props.side ?? "top",
          ref: elementRef(setPanel),
        },
        [props.content],
      ),
    ];
  },
);
