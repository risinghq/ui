// A link with a preview of where it goes, on the browser's own popover.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/popover.css";
import "@risinghq/ui/theme/overlay.css";
import { restPopup } from "@risinghq/ui/popup";
import {
  useEffect,
  useId,
  useRef,
  useSyncExternalStore,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from "react";

export type HoverCardProps = Omit<ComponentProps<"a">, "ref"> & {
  /** The link's text. */
  trigger: ReactNode;
  href: string;
  /** The preview shown on hover and focus. */
  children: ReactNode;
  side?: "top" | "right" | "bottom" | "left";
  /** Ms the pointer rests on the link first. */
  delay?: number;
  /** Ms it may be off both before the preview goes. */
  closeDelay?: number;
};

const neverChanges = () => () => {};

/** A link whose target is previewed while the pointer rests on it. */
export function HoverCard({
  trigger,
  children,
  side = "bottom",
  delay = 600,
  closeDelay = 300,
  style,
  ...rest
}: HoverCardProps) {
  const id = useId();
  const link = useRef<HTMLAnchorElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const latest = useRef({ delay, closeDelay });

  // Server HTML with a preview in a paragraph would be split by the browser.
  const isOnPage = useSyncExternalStore(
    neverChanges,
    () => true,
    () => false,
  );

  useEffect(() => {
    latest.current = { delay, closeDelay };
  });
  useEffect(() => {
    if (!isOnPage) return;
    return restPopup(link.current!, panel.current!, () => latest.current);
  }, [isOnPage]);

  return (
    <>
      <a
        {...rest}
        style={{ ...style, anchorName: `--${id}` } as CSSProperties}
        data-slot="hover-card-trigger"
        ref={link}
      >
        {trigger}
      </a>
      {isOnPage ? (
        <div
          id={id}
          style={{ positionAnchor: `--${id}` } as CSSProperties}
          popover="manual"
          data-slot="hover-card-content"
          data-anchored=""
          data-side={side}
          ref={panel}
        >
          {children}
        </div>
      ) : null}
    </>
  );
}
