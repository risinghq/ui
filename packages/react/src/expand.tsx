// A view that grows out of what opened it, over the whole window or a part of
// the page. Painted by the theme's expand.css and run by @risinghq/ui/expand.

import { expand } from "@risinghq/ui/expand";

import "@risinghq/ui/theme/expand.css";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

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
  picture?: () => ReactNode;
  /** What is over the picture. `data-arrive` on an element makes it wait until
   * the view is nearly open. */
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
};

export function Expand({
  open,
  onOpenChange,
  label,
  from,
  within,
  picture,
  children,
  className,
  style,
}: ExpandProps) {
  const root = useRef<HTMLDialogElement>(null);
  const read = () => ({
    from: () => from?.(),
    within: () => within?.(),
    onDismiss: () => onOpenChange(false),
  });
  const work = useRef(read());

  useEffect(() => {
    work.current = read();
  });
  useEffect(() => expand(root.current!, () => work.current), []);

  return (
    <dialog
      data-slot="expand"
      data-open={open ? "" : undefined}
      aria-label={label}
      className={className}
      style={style}
      ref={root}
    >
      {picture && <div data-slot="expand-picture">{picture()}</div>}
      <div data-slot="expand-content">{children}</div>
    </dialog>
  );
}
