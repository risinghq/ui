// A panel anchored to the button that opens it, on the browser's own popover.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/popover.css";
import "@risinghq/ui/theme/overlay.css";
import { pressPopup, type PressPopup } from "@risinghq/ui/popup";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from "react";

export type PopoverProps = Omit<ComponentProps<"div">, "ref" | "title"> & {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The trigger button's label. */
  trigger: ReactNode;
  /** Names the trigger and the panel, when the trigger shows only an icon. */
  label?: string;
  /** The trigger button's variant; secondary is the outlined default, and bare
   * leaves the look to the part around it. */
  variant?: "primary" | "secondary" | "ghost" | "danger" | "bare";
  /** Keeps the trigger from opening it. */
  disabled?: boolean;
  title?: ReactNode;
  description?: ReactNode;
  /** Buttons along the bottom. */
  actions?: ReactNode;
  side?: "top" | "right" | "bottom" | "left";
  /** Lines the panel up with an edge of its trigger, below it. */
  align?: "start" | "end";
};

/** A panel anchored to its trigger; focus leaving it closes it. */
export function Popover({
  open,
  defaultOpen = false,
  onOpenChange,
  trigger,
  label,
  variant,
  disabled,
  title,
  description,
  children,
  actions,
  side = "bottom",
  align,
  style,
  ...rest
}: PopoverProps) {
  const id = useId();
  const isBare = variant === "bare";
  // The browser has opened or closed it already. Each report is a new object,
  // so the panel is matched again after an owner who refuses.
  const [reported, setReported] = useState({ open: defaultOpen });
  const isOpen = open ?? reported.open;
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const popup = useRef<PressPopup>(null);

  function report(next: boolean) {
    if (next === isOpen) return;
    setReported({ open: next });
    onOpenChange?.(next);
  }
  const latest = useRef(report);

  useEffect(() => {
    latest.current = report;
  });
  useEffect(() => {
    const running = pressPopup(button.current!, panel.current!, (next) =>
      latest.current(next),
    );
    popup.current = running;
    return running.stop;
  }, []);
  useEffect(() => popup.current!.sync(open ?? reported.open), [open, reported]);

  return (
    <>
      <button
        type="button"
        popoverTarget={id}
        style={{ anchorName: `--${id}` } as CSSProperties}
        data-slot="popover-trigger"
        data-variant={isBare || variant === "secondary" ? undefined : variant}
        data-bare={isBare ? "" : undefined}
        aria-label={label}
        aria-haspopup="dialog"
        disabled={disabled}
        data-open={isOpen ? "" : undefined}
        data-closed={isOpen ? undefined : ""}
        ref={button}
      >
        {trigger}
      </button>
      <div
        {...rest}
        id={id}
        style={{ ...style, positionAnchor: `--${id}` } as CSSProperties}
        popover="auto"
        role="dialog"
        tabIndex={-1}
        data-slot="popover-content"
        data-anchored=""
        data-side={side}
        data-align={align}
        aria-label={title ? undefined : label}
        aria-labelledby={title ? `${id}-title` : undefined}
        ref={panel}
      >
        {title ? (
          <h2 id={`${id}-title`} data-slot="popover-title">
            {title}
          </h2>
        ) : null}
        {description ? (
          <p data-slot="popover-description">{description}</p>
        ) : null}
        {children}
        {actions ? (
          <footer data-slot="overlay-actions">{actions}</footer>
        ) : null}
      </div>
    </>
  );
}
