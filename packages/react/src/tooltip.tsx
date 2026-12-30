// A short label by its trigger, on the browser's own popover.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/tooltip.css";
import "@risinghq/ui/theme/overlay.css";
import { restPopup } from "@risinghq/ui/popup";
import {
  useEffect,
  useId,
  useRef,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from "react";

export type TooltipProps = Omit<ComponentProps<"button">, "content" | "ref"> & {
  /** The text shown on hover and focus. */
  content: ReactNode;
  /** The trigger button's label. */
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  side?: "top" | "right" | "bottom" | "left";
  /** Ms the pointer rests on the trigger first. */
  delay?: number;
  /** Ms it may be off both before the label goes. */
  closeDelay?: number;
};

/** A short label shown while the pointer rests on, or focus is on, its trigger. */
export function Tooltip({
  content,
  variant,
  side = "top",
  delay = 200,
  closeDelay = 0,
  style,
  ...rest
}: TooltipProps) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLSpanElement>(null);
  const latest = useRef({ delay, closeDelay });

  useEffect(() => {
    latest.current = { delay, closeDelay };
  });
  useEffect(
    () => restPopup(button.current!, panel.current!, () => latest.current),
    [],
  );

  // The label is a span, since the trigger may stand in a paragraph.
  return (
    <>
      <button
        type="button"
        {...rest}
        style={{ ...style, anchorName: `--${id}` } as CSSProperties}
        data-slot="tooltip-trigger"
        data-variant={variant === "secondary" ? undefined : variant}
        aria-describedby={id}
        ref={button}
      />
      <span
        id={id}
        style={{ positionAnchor: `--${id}` } as CSSProperties}
        popover="manual"
        role="tooltip"
        data-slot="tooltip-content"
        data-anchored=""
        data-side={side}
        ref={panel}
      >
        {content}
      </span>
    </>
  );
}
